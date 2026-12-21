import 'server-only';
import crypto from 'node:crypto';
import { OrderStatus as PrismaOrderStatus, PaymentMethod as PrismaPaymentMethod } from '@prisma/client';
import bcrypt from 'bcryptjs';
import type {
  Order,
  OrderPaymentInfo,
  OrderStatus,
  PaymentMethod,
  PaymentStatusType,
  RefundStatusType,
} from '@/types/order';
import type { ProductIllustrationType } from '@/types/product';
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  ValidationError,
} from '../../lib/errors/AppError';
import { ordersRepository, OrdersRepository, OrderWithRelations } from './orders.repository';
import { CreateOrderInput } from './orders.schema';

function mapStatusToFrontend(status: PrismaOrderStatus): OrderStatus {
  switch (status) {
    case PrismaOrderStatus.SHIPPED:
      return 'Shipped';
    case PrismaOrderStatus.DELIVERED:
      return 'Delivered';
    case PrismaOrderStatus.CANCELLED:
    case PrismaOrderStatus.RETURNED:
      return 'Cancelled';
    default:
      return 'Pending';
  }
}

function mapStatusFromFrontend(status: string): PrismaOrderStatus {
  switch (status.toUpperCase()) {
    case 'SHIPPED':
      return PrismaOrderStatus.SHIPPED;
    case 'DELIVERED':
      return PrismaOrderStatus.DELIVERED;
    case 'CANCELLED':
      return PrismaOrderStatus.CANCELLED;
    case 'CONFIRMED':
      return PrismaOrderStatus.CONFIRMED;
    case 'PACKED':
      return PrismaOrderStatus.PACKED;
    case 'RETURNED':
      return PrismaOrderStatus.RETURNED;
    default:
      return PrismaOrderStatus.PLACED;
  }
}

function mapPaymentToFrontend(method: PrismaPaymentMethod): {
  method: PaymentMethod;
  display: string;
} {
  switch (method) {
    case PrismaPaymentMethod.UPI:
      return { method: 'upi', display: 'UPI' };
    case PrismaPaymentMethod.CARD:
      return { method: 'card', display: 'Card' };
    case PrismaPaymentMethod.NETBANKING:
      return { method: 'netbanking', display: 'Net banking' };
    default:
      return { method: 'cod', display: 'Cash on delivery' };
  }
}

function mapPaymentFromFrontend(method: PaymentMethod): PrismaPaymentMethod {
  switch (method) {
    case 'upi':
      return PrismaPaymentMethod.UPI;
    case 'card':
      return PrismaPaymentMethod.CARD;
    case 'netbanking':
      return PrismaPaymentMethod.NETBANKING;
    default:
      return PrismaPaymentMethod.COD;
  }
}

function mapOrderToDto(o: OrderWithRelations): Order {
  const addr = (o.shippingAddress || {}) as {
    fullName?: string;
    pincode?: string;
    addressLine1?: string;
    addressLine2?: string;
    city?: string;
    state?: string;
  };
  const paymentInfo = mapPaymentToFrontend(o.paymentMethod);

  const items = o.items.map((item) => {
    const product = item.variant?.product;
    const opts = item.variant?.options as {
      shade?: { id?: string; name?: string; hex?: string };
    } | null;

    return {
      id: item.id,
      productId: product?.id || item.variantId || item.id,
      name: item.productTitle,
      slug: product?.slug || item.sku.toLowerCase(),
      price: Math.round(item.pricePaise / 100),
      quantity: item.quantity,
      subtitle: product?.subtitle || item.variantTitle || undefined,
      shade: opts?.shade?.name
        ? {
            id: opts.shade.id || item.variantId || item.id,
            name: opts.shade.name,
            hex: opts.shade.hex || '#C07080',
          }
        : undefined,
      illustrationType:
        (product?.illustrationType as ProductIllustrationType) || 'serum',
      image: item.thumbnailUrl || product?.images?.[0]?.url || undefined,
      tintBg: product?.tintBg || '#F3E1DC',
    };
  });

  const itemCount = o.items.reduce((sum, it) => sum + it.quantity, 0);
  const primaryPayment = o.payments?.[0];
  const paymentStatus: PaymentStatusType =
    (primaryPayment?.status as PaymentStatusType) ||
    (o.paymentMethod === PrismaPaymentMethod.COD ? 'PENDING' : 'CREATED');

  const mappedPaymentInfo: OrderPaymentInfo = {
    method: paymentInfo.method,
    methodDisplay: paymentInfo.display,
    status: paymentStatus,
    refundStatus: (primaryPayment?.refundStatus as RefundStatusType) || 'NONE',
    amount: primaryPayment
      ? Math.round(primaryPayment.amountPaise / 100)
      : Math.round(o.totalAmountPaise / 100),
    refundedAmount: primaryPayment
      ? Math.round(primaryPayment.refundedAmountPaise / 100)
      : 0,
    razorpayOrderId:
      primaryPayment?.razorpayOrderId ||
      o.checkoutIntent?.razorpayOrderId ||
      undefined,
    razorpayPaymentId:
      primaryPayment?.razorpayPaymentId ||
      primaryPayment?.gatewayReference ||
      undefined,
    capturedAt: primaryPayment?.capturedAt
      ? primaryPayment.capturedAt.toISOString()
      : undefined,
    createdAt: (primaryPayment?.createdAt || o.createdAt).toISOString(),
    refunds: (o.refunds || []).map((r) => ({
      id: r.id,
      razorpayRefundId: r.razorpayRefundId,
      amount: Math.round(r.amountPaise / 100),
      status: r.status as RefundStatusType,
      reason: r.reason || undefined,
      initiatedBy: r.initiatedBy || undefined,
      createdAt: r.createdAt.toISOString(),
    })),
    transactions: (o.paymentTransactions || []).map((t) => ({
      id: t.id,
      eventType: t.eventType,
      eventId: t.eventId || undefined,
      status: t.status,
      amount:
        t.amountPaise !== null && t.amountPaise !== undefined
          ? Math.round(t.amountPaise / 100)
          : undefined,
      gatewayReference: t.gatewayReference || undefined,
      createdAt: t.createdAt.toISOString(),
    })),
  };

  return {
    id: `#${o.orderNumber}`,
    customer: {
      fullName: o.customerName,
      email: o.customerEmail,
      phone: o.customerPhone,
    },
    shippingAddress: {
      fullName: addr.fullName || o.customerName,
      pincode: addr.pincode || '',
      addressLine1: addr.addressLine1 || '',
      addressLine2: addr.addressLine2,
      city: addr.city || '',
      state: addr.state || '',
    },
    items,
    itemCount,
    subtotal: Math.round(o.subtotalPaise / 100),
    discount: Math.round(o.discountPaise / 100),
    shippingFee: Math.round(o.shippingFeePaise / 100),
    codFee: Math.round(o.codFeePaise / 100),
    total: Math.round(o.totalAmountPaise / 100),
    paymentMethod: paymentInfo.method,
    paymentMethodDisplay: paymentInfo.display,
    paymentStatus,
    paymentInfo: mappedPaymentInfo,
    status: mapStatusToFrontend(o.status),
    couponCode: o.couponCode || undefined,
    createdAt: o.createdAt.toISOString(),
    estimatedDelivery: o.estimatedDelivery
      ? o.estimatedDelivery.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        })
      : 'Within 3–5 business days',
    trackingNumber: o.trackingNumber || undefined,
  };
}

export class OrdersService {
  constructor(private readonly repository: OrdersRepository = ordersRepository) {}

  async listOrders(userEmail?: string, userId?: string): Promise<Order[]> {
    const rows = await this.repository.findAll(userEmail, userId);
    return rows.map(mapOrderToDto);
  }

  async getOrderById(idOrNumber: string): Promise<Order> {
    const row = await this.repository.findByIdOrOrderNumber(idOrNumber);
    if (!row) {
      throw new NotFoundError(`Order "${idOrNumber}" not found`);
    }
    return mapOrderToDto(row);
  }

  async getOrderForCustomer(
    idOrNumber: string,
    userId: string,
    userEmail: string
  ): Promise<Order> {
    const row = await this.repository.findByIdOrOrderNumber(idOrNumber);
    if (!row) {
      throw new NotFoundError(`Order "${idOrNumber}" not found`);
    }
    const matchesUserId = Boolean(row.userId && row.userId === userId);
    const matchesEmail =
      row.customerEmail.toLowerCase() === userEmail.toLowerCase();
    if (!matchesUserId && !matchesEmail) {
      throw new ForbiddenError('You do not have permission to view this order.');
    }
    return mapOrderToDto(row);
  }

  async createOrder(input: CreateOrderInput, userId?: string): Promise<Order> {
    if (input.paymentMethod === 'upi') {
      throw new ValidationError(
        'UPI payments must be verified through the Razorpay payment gateway before placing an order.'
      );
    }

    const defaultCustomerHash = await bcrypt.hash(
      crypto.randomBytes(24).toString('hex'),
      10
    );

    try {
      const created = await this.repository.createOrderInTransaction({
        userId,
        customer: {
          fullName: input.customer.fullName.trim(),
          email: input.customer.email.trim(),
          phone: input.customer.phone.trim(),
        },
        shippingAddress: input.shippingAddress,
        items: input.items.map((item) => ({
          productId: item.productId,
          slug: item.slug,
          shadeId: item.shade?.id,
          shadeName: item.shade?.name,
          quantity: item.quantity,
        })),
        paymentMethod: mapPaymentFromFrontend(input.paymentMethod),
        couponCode: input.couponCode,
        defaultCustomerHash,
      });

      return mapOrderToDto(created);
    } catch (err: unknown) {
      if (err instanceof Error) {
        if (err.message.startsWith('PRODUCT_NOT_FOUND:')) {
          throw new NotFoundError('One or more products in your bag could not be found');
        }
        if (err.message.startsWith('INSUFFICIENT_STOCK:')) {
          const name = err.message.replace('INSUFFICIENT_STOCK:', '');
          throw new ConflictError(`Insufficient stock available for "${name}"`);
        }
        if (err.message === 'COUPON_LIMIT_REACHED') {
          throw new ConflictError('This coupon has reached its maximum usage limit');
        }
        if (err.message === 'COD_DISABLED') {
          throw new ValidationError('Cash on Delivery is currently unavailable for orders.');
        }
        if (err.message.startsWith('COD_LIMIT_EXCEEDED:')) {
          const limit = err.message.replace('COD_LIMIT_EXCEEDED:', '');
          throw new ValidationError(
            `Cash on Delivery is only available for orders up to ₹${limit}. Please pay via UPI / QR.`
          );
        }
        if (err.message.startsWith('COD_PINCODE_BLOCKED:')) {
          const pin = err.message.replace('COD_PINCODE_BLOCKED:', '');
          throw new ValidationError(
            `Cash on Delivery is currently not serviceable for pincode ${pin}. Please pay via UPI / QR.`
          );
        }
      }
      throw err;
    }
  }

  async updateOrderStatus(idOrNumber: string, status: string): Promise<Order> {
    const existing = await this.repository.findByIdOrOrderNumber(idOrNumber);
    if (!existing) {
      throw new NotFoundError(`Order "${idOrNumber}" not found`);
    }

    const updated = await this.repository.updateStatus(
      existing.id,
      mapStatusFromFrontend(status)
    );
    return mapOrderToDto(updated);
  }
}

export { mapOrderToDto, mapPaymentFromFrontend };
export const ordersService = new OrdersService();
