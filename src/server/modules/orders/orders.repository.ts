import 'server-only';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import {
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  Prisma,
  RefundStatus,
  UserRole,
} from '@prisma/client';
import { serverEnv } from '../../config/env';
import { prisma } from '../../db/prisma';
import { evaluateCouponDiscountPaise } from '../coupons/couponDiscount';

export const ORDER_TX_OPTIONS = {
  maxWait: 10_000,
  timeout: 25_000,
} as const;

const orderInclude = {
  items: {
    include: {
      variant: {
        include: {
          product: {
            include: {
              images: { orderBy: { sortOrder: 'asc' as const } },
            },
          },
        },
      },
    },
  },
  statusHistory: {
    orderBy: { createdAt: 'desc' as const },
  },
  payments: {
    orderBy: { createdAt: 'desc' as const },
  },
  refunds: {
    orderBy: { createdAt: 'desc' as const },
  },
  paymentTransactions: {
    orderBy: { createdAt: 'desc' as const },
  },
  checkoutIntent: {
    select: {
      id: true,
      razorpayOrderId: true,
      paymentStatus: true,
      expiresAt: true,
    },
  },
};

export type OrderWithRelations = Prisma.OrderGetPayload<{
  include: typeof orderInclude;
}>;

type QuoteProductItem = {
  productId: string;
  slug?: string;
  shadeId?: string;
  shadeName?: string;
  quantity: number;
};

type DbProductClient = Pick<Prisma.TransactionClient, 'product'>;

export class OrdersRepository {
  private async resolveOrderLineItems(
    db: DbProductClient,
    items: QuoteProductItem[],
    includeImages: boolean
  ) {
    const productIds = Array.from(
      new Set(items.map((item) => item.productId).filter(Boolean))
    );
    const slugs = Array.from(
      new Set(
        items
          .map((item) => item.slug)
          .filter((slug): slug is string => Boolean(slug))
      )
    );

    const products = await db.product.findMany({
      where: {
        deletedAt: null,
        OR: [
          ...(productIds.length > 0 ? [{ id: { in: productIds } }] : []),
          ...(slugs.length > 0 ? [{ slug: { in: slugs } }] : []),
        ],
      },
      include: {
        ...(includeImages
          ? { images: { orderBy: { sortOrder: 'asc' as const } } }
          : {}),
        variants: {
          where: { deletedAt: null },
          include: { inventory: true },
        },
      },
    });

    const byId = new Map(products.map((p) => [p.id, p]));
    const bySlug = new Map(products.map((p) => [p.slug, p]));

    return items.map((reqItem) => {
      const product =
        byId.get(reqItem.productId) ??
        (reqItem.slug ? bySlug.get(reqItem.slug) : undefined);

      if (!product || product.variants.length === 0) {
        throw new Error(`PRODUCT_NOT_FOUND:${reqItem.productId}`);
      }

      let variant =
        product.variants.find((v) => v.isDefault) || product.variants[0];
      if (reqItem.shadeId || reqItem.shadeName) {
        const matched = product.variants.find((v) => {
          const opts = v.options as {
            shade?: { id?: string; name?: string };
          } | null;
          return (
            (reqItem.shadeId && opts?.shade?.id === reqItem.shadeId) ||
            (reqItem.shadeName &&
              opts?.shade?.name?.toLowerCase() ===
                reqItem.shadeName.toLowerCase()) ||
            v.title.toLowerCase() === reqItem.shadeName?.toLowerCase()
          );
        });
        if (matched) variant = matched;
      }

      return { reqItem, product, variant };
    });
  }
  async findAll(userEmail?: string, userId?: string): Promise<OrderWithRelations[]> {
    const customerFilter =
      userId && userEmail
        ? {
            OR: [
              { userId },
              { customerEmail: { equals: userEmail, mode: 'insensitive' as const } },
            ],
          }
        : userId
          ? { userId }
          : userEmail
            ? { customerEmail: { equals: userEmail, mode: 'insensitive' as const } }
            : {};

    return prisma.order.findMany({
      where: {
        deletedAt: null,
        ...customerFilter,
      },
      include: orderInclude,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdOrOrderNumber(idOrNumber: string): Promise<OrderWithRelations | null> {
    const clean = idOrNumber.replace(/^#/, '').trim();
    return prisma.order.findFirst({
      where: {
        deletedAt: null,
        OR: [
          { id: idOrNumber },
          { orderNumber: { equals: clean, mode: 'insensitive' } },
          { orderNumber: { equals: idOrNumber, mode: 'insensitive' } },
        ],
      },
      include: orderInclude,
    });
  }

  async findPaymentByGatewayReference(gatewayReference: string) {
    return prisma.payment.findFirst({
      where: {
        OR: [
          { gatewayReference },
          { razorpayPaymentId: gatewayReference },
        ],
      },
      include: {
        order: {
          include: orderInclude,
        },
      },
    });
  }

  async calculateOrderQuote(params: {
    items: Array<{
      productId: string;
      slug?: string;
      shadeId?: string;
      shadeName?: string;
      quantity: number;
    }>;
    paymentMethod: PaymentMethod;
    couponCode?: string;
  }): Promise<{
    subtotalPaise: number;
    discountPaise: number;
    shippingFeePaise: number;
    codFeePaise: number;
    totalAmountPaise: number;
  }> {
    const settings = await prisma.storeSettings.findFirst();
    const freeThresholdPaise = settings?.freeShippingThresholdPaise ?? 99900;
    const standardShippingPaise = settings?.standardShippingFeePaise ?? 9900;

    let subtotalPaise = 0;

    const resolvedProducts = await this.resolveOrderLineItems(
      prisma,
      params.items,
      false
    );
    for (const { reqItem, product, variant } of resolvedProducts) {
      if (variant.inventory && variant.inventory.quantity < reqItem.quantity) {
        throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
      }

      subtotalPaise += variant.pricePaise * reqItem.quantity;
    }

    let discountPaise = 0;
    if (params.couponCode) {
      const coupon = await prisma.coupon.findUnique({
        where: { code: params.couponCode.toUpperCase().trim() },
      });
      const evaluated = evaluateCouponDiscountPaise(coupon, subtotalPaise);
      if (evaluated.valid) {
        discountPaise = evaluated.discountPaise;
      }
    }

    const afterDiscountPaise = Math.max(0, subtotalPaise - discountPaise);
    const shippingFeePaise =
      afterDiscountPaise >= freeThresholdPaise || afterDiscountPaise === 0
        ? 0
        : standardShippingPaise;
    const codFeePaise = 0;
    const totalAmountPaise = afterDiscountPaise + shippingFeePaise + codFeePaise;

    return {
      subtotalPaise,
      discountPaise,
      shippingFeePaise,
      codFeePaise,
      totalAmountPaise,
    };
  }

  async createOrderInTransaction(params: {
    customer: {
      fullName: string;
      email: string;
      phone: string;
    };
    shippingAddress: {
      fullName: string;
      pincode: string;
      addressLine1: string;
      addressLine2?: string;
      city: string;
      state: string;
      saveAddress?: boolean;
    };
    items: Array<{
      productId: string;
      slug?: string;
      shadeId?: string;
      shadeName?: string;
      quantity: number;
    }>;
    userId?: string;
    checkoutIntentId?: string;
    paymentMethod: PaymentMethod;
    couponCode?: string;
    defaultCustomerHash?: string;
    lockedQuote?: {
      subtotalPaise: number;
      discountPaise: number;
      shippingFeePaise: number;
      codFeePaise: number;
      totalAmountPaise: number;
    };
    paymentVerification?: {
      gatewayReference: string;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
      capturedAt?: Date;
      eventId?: string;
      source?: string;
      gatewayResponse: Prisma.InputJsonValue;
      paymentStatus: PaymentStatus;
    };
  }): Promise<OrderWithRelations> {
    return prisma.$transaction(async (tx) => {
      if (params.checkoutIntentId) {
        const claimed = await tx.checkoutIntent.updateMany({
          where: {
            id: params.checkoutIntentId,
            orderCreated: false,
          },
          data: {
            orderCreated: true,
            paymentStatus:
              params.paymentVerification?.paymentStatus ?? PaymentStatus.CAPTURED,
            razorpayPaymentId:
              params.paymentVerification?.razorpayPaymentId ??
              params.paymentVerification?.gatewayReference,
            ...(params.paymentVerification?.razorpaySignature
              ? { razorpaySignature: params.paymentVerification.razorpaySignature }
              : {}),
          },
        });

        if (claimed.count === 0) {
          const existingOrder = await tx.order.findFirst({
            where: {
              checkoutIntent: { id: params.checkoutIntentId },
            },
            include: orderInclude,
          });
          if (existingOrder) {
            return existingOrder;
          }
        }
      }

      if (params.paymentVerification?.razorpayPaymentId) {
        const existingPayment = await tx.payment.findUnique({
          where: {
            razorpayPaymentId: params.paymentVerification.razorpayPaymentId,
          },
          include: {
            order: {
              include: orderInclude,
            },
          },
        });
        if (existingPayment?.order) {
          return existingPayment.order;
        }
      }

      const settings = await tx.storeSettings.findFirst();
      const freeThresholdPaise = settings?.freeShippingThresholdPaise ?? 99900;
      const standardShippingPaise = settings?.standardShippingFeePaise ?? 9900;

      // Resolve customer user by explicit userId or email (creates CUSTOMER if new)
      let user = params.userId
        ? await tx.user.findUnique({ where: { id: params.userId } })
        : null;

      if (!user) {
        user = await tx.user.findUnique({
          where: { email: params.customer.email.toLowerCase() },
        });
      }

      if (!user) {
        const fallbackHash =
          params.defaultCustomerHash ||
          (await bcrypt.hash(crypto.randomBytes(24).toString('hex'), 10));
        user = await tx.user.create({
          data: {
            email: params.customer.email.toLowerCase(),
            name: params.customer.fullName,
            phone: params.customer.phone,
            passwordHash: fallbackHash,
            role: UserRole.CUSTOMER,
          },
        });
      }

      if (params.shippingAddress.saveAddress) {
        const hasAddress = await tx.address.findFirst({
          where: { userId: user.id },
        });
        if (!hasAddress) {
          await tx.address.create({
            data: {
              userId: user.id,
              fullName: params.shippingAddress.fullName,
              phone: params.customer.phone,
              addressLine1: params.shippingAddress.addressLine1,
              addressLine2: params.shippingAddress.addressLine2,
              city: params.shippingAddress.city,
              state: params.shippingAddress.state,
              postalCode: params.shippingAddress.pincode,
              isDefault: true,
            },
          });
        }
      }

      let subtotalPaise = 0;
      const resolvedItems: Array<{
        variantId: string;
        productTitle: string;
        variantTitle: string;
        sku: string;
        pricePaise: number;
        quantity: number;
        totalPaise: number;
        thumbnailUrl?: string;
      }> = [];

      const resolvedProducts = await this.resolveOrderLineItems(
        tx,
        params.items,
        true
      );

      for (const { reqItem, product, variant } of resolvedProducts) {
        if (variant.inventory) {
          const decremented = await tx.inventory.updateMany({
            where: {
              id: variant.inventory.id,
              quantity: { gte: reqItem.quantity },
            },
            data: {
              quantity: { decrement: reqItem.quantity },
            },
          });
          if (decremented.count === 0) {
            throw new Error(`INSUFFICIENT_STOCK:${product.name}`);
          }
        }

        const lineTotalPaise = variant.pricePaise * reqItem.quantity;
        subtotalPaise += lineTotalPaise;
        const productWithImages = product as typeof product & {
          images?: Array<{ url: string }>;
        };

        resolvedItems.push({
          variantId: variant.id,
          productTitle: product.name,
          variantTitle: variant.title,
          sku: variant.sku,
          pricePaise: variant.pricePaise,
          quantity: reqItem.quantity,
          totalPaise: lineTotalPaise,
          thumbnailUrl: productWithImages.images?.[0]?.url,
        });
      }

      // Apply coupon if valid & increment usage atomically inside transaction
      let discountPaise = 0;
      let appliedCouponCode: string | undefined;
      if (params.couponCode) {
        const normalizedCode = params.couponCode.toUpperCase().trim();
        const coupon = await tx.coupon.findUnique({
          where: { code: normalizedCode },
        });
        const evaluated = evaluateCouponDiscountPaise(coupon, subtotalPaise);
        if (coupon && evaluated.valid) {
          if (coupon.usageLimit !== null) {
            const inc = await tx.coupon.updateMany({
              where: {
                id: coupon.id,
                usageCount: { lt: coupon.usageLimit },
              },
              data: { usageCount: { increment: 1 } },
            });
            if (inc.count === 0) {
              throw new Error('COUPON_LIMIT_REACHED');
            }
          } else {
            await tx.coupon.update({
              where: { id: coupon.id },
              data: { usageCount: { increment: 1 } },
            });
          }
          discountPaise = evaluated.discountPaise;
          appliedCouponCode = coupon.code;
        }
      }

      const afterDiscountPaise = Math.max(0, subtotalPaise - discountPaise);
      const computedShippingFeePaise =
        afterDiscountPaise >= freeThresholdPaise || afterDiscountPaise === 0
          ? 0
          : standardShippingPaise;
      const codFeePaise = params.lockedQuote?.codFeePaise ?? 0;
      const finalSubtotalPaise = params.lockedQuote?.subtotalPaise ?? subtotalPaise;
      const finalDiscountPaise = params.lockedQuote?.discountPaise ?? discountPaise;
      const finalShippingFeePaise =
        params.lockedQuote?.shippingFeePaise ?? computedShippingFeePaise;
      const totalAmountPaise =
        params.lockedQuote?.totalAmountPaise ??
        Math.max(0, afterDiscountPaise + computedShippingFeePaise + codFeePaise);

      if (params.paymentMethod === PaymentMethod.COD) {
        if (settings && !settings.codEnabled) {
          throw new Error('COD_DISABLED');
        }
        const maxCodPaise = serverEnv.COD_MAX_ORDER_RUPEES * 100;
        if (totalAmountPaise > maxCodPaise) {
          throw new Error(`COD_LIMIT_EXCEEDED:${serverEnv.COD_MAX_ORDER_RUPEES}`);
        }
        if (serverEnv.COD_ALLOWED_PINCODES) {
          const allowedSet = new Set(
            serverEnv.COD_ALLOWED_PINCODES.split(',')
              .map((pin) => pin.trim())
              .filter(Boolean)
          );
          if (
            allowedSet.size > 0 &&
            !allowedSet.has(params.shippingAddress.pincode.trim())
          ) {
            throw new Error(`COD_PINCODE_BLOCKED:${params.shippingAddress.pincode.trim()}`);
          }
        }
      }

      const randomDigits = crypto.randomInt(10000, 99999);
      const orderNumber = `GL-${randomDigits}`;
      const isVerifiedGatewayPayment = Boolean(params.paymentVerification);
      const initialOrderStatus = isVerifiedGatewayPayment
        ? OrderStatus.CONFIRMED
        : OrderStatus.PLACED;
      const paymentStatus =
        params.paymentVerification?.paymentStatus ?? PaymentStatus.PENDING;
      const capturedAt =
        paymentStatus === PaymentStatus.CAPTURED
          ? params.paymentVerification?.capturedAt ?? new Date()
          : null;

      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          status: initialOrderStatus,
          subtotalPaise: finalSubtotalPaise,
          discountPaise: finalDiscountPaise,
          shippingFeePaise: finalShippingFeePaise,
          codFeePaise,
          totalAmountPaise,
          paymentMethod: params.paymentMethod,
          couponCode: appliedCouponCode,
          customerName: params.customer.fullName,
          customerEmail: params.customer.email.toLowerCase(),
          customerPhone: params.customer.phone,
          shippingAddress: params.shippingAddress,
          estimatedDelivery: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
          items: {
            create: resolvedItems,
          },
          statusHistory: {
            create: {
              status: initialOrderStatus,
              note: isVerifiedGatewayPayment
                ? `Paid via Razorpay UPI (${params.paymentVerification?.gatewayReference})`
                : 'Order placed with Cash on Delivery',
            },
          },
          payments: {
            create: {
              amountPaise: totalAmountPaise,
              method: params.paymentMethod,
              status: paymentStatus,
              refundStatus: RefundStatus.NONE,
              refundedAmountPaise: 0,
              razorpayOrderId: params.paymentVerification?.razorpayOrderId,
              razorpayPaymentId:
                params.paymentVerification?.razorpayPaymentId ??
                (isVerifiedGatewayPayment
                  ? params.paymentVerification?.gatewayReference
                  : undefined),
              gatewayReference: params.paymentVerification?.gatewayReference,
              gatewayResponse: params.paymentVerification?.gatewayResponse,
              capturedAt,
            },
          },
        },
        include: orderInclude,
      });

      let linkedIntent = createdOrder.checkoutIntent;
      if (params.checkoutIntentId) {
        linkedIntent = await tx.checkoutIntent.update({
          where: { id: params.checkoutIntentId },
          data: {
            orderId: createdOrder.id,
            orderCreated: true,
            paymentStatus,
          },
          select: {
            id: true,
            razorpayOrderId: true,
            paymentStatus: true,
            expiresAt: true,
          },
        });
      }

      const createdPayment = createdOrder.payments[0];
      const createdTransaction = await tx.paymentTransaction.create({
        data: {
          paymentId: createdPayment?.id,
          checkoutIntentId: params.checkoutIntentId,
          orderId: createdOrder.id,
          eventType: isVerifiedGatewayPayment
            ? `PAYMENT_CAPTURED_${params.paymentVerification?.source ?? 'VERIFY'}`
            : 'COD_ORDER_CREATED',
          eventId: params.paymentVerification?.eventId,
          status: paymentStatus,
          amountPaise: totalAmountPaise,
          gatewayReference: params.paymentVerification?.gatewayReference,
          payload: params.paymentVerification?.gatewayResponse,
        },
      });

      return {
        ...createdOrder,
        checkoutIntent: linkedIntent,
        paymentTransactions: [createdTransaction, ...createdOrder.paymentTransactions],
      };
    }, ORDER_TX_OPTIONS);
  }

  async updateStatus(
    orderId: string,
    status: OrderStatus
  ): Promise<OrderWithRelations> {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.order.update({
        where: { id: orderId },
        data: { status },
        include: orderInclude,
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId,
          status,
          note: `Order status updated to ${status}`,
        },
      });

      if (status === OrderStatus.DELIVERED && updated.paymentMethod === PaymentMethod.COD) {
        const pendingCodPayment = updated.payments.find(
          (p) => p.method === PaymentMethod.COD && p.status === PaymentStatus.PENDING
        );
        if (pendingCodPayment) {
          const capturedAt = new Date();
          await tx.payment.update({
            where: { id: pendingCodPayment.id },
            data: {
              status: PaymentStatus.CAPTURED,
              capturedAt,
            },
          });
          await tx.paymentTransaction.create({
            data: {
              paymentId: pendingCodPayment.id,
              orderId,
              eventType: 'COD_COLLECTED',
              status: PaymentStatus.CAPTURED,
              amountPaise: pendingCodPayment.amountPaise,
              gatewayReference: pendingCodPayment.id,
            },
          });
          return tx.order.findUniqueOrThrow({
            where: { id: orderId },
            include: orderInclude,
          });
        }
      }

      await tx.auditLog.create({
        data: {
          action: 'ORDER_STATUS_UPDATED',
          entityType: 'Order',
          entityId: orderId,
          payload: { status },
        },
      });

      return updated;
    });
  }
}

export const ordersRepository = new OrdersRepository();
