import 'server-only';
import crypto from 'node:crypto';
import {
  PaymentMethod,
  PaymentStatus,
  Prisma,
  RefundStatus,
} from '@prisma/client';
import type { Order } from '@/types/order';
import { serverEnv } from '../../config/env';
import { prisma } from '../../db/prisma';
import {
  AppError,
  ConflictError,
  NotFoundError,
  UnauthorizedError,
  ValidationError,
} from '../../lib/errors/AppError';
import { logger } from '../../lib/logger/logger';
import { ordersRepository } from '../orders/orders.repository';
import { mapOrderToDto } from '../orders/orders.service';
import {
  InitiateRefundInput,
  RazorpayCheckoutInput,
  ReconcilePaymentsInput,
  VerifyRazorpayPaymentInput,
} from './payments.schema';
import {
  deriveRefundStatusFromTotals,
  evaluateRefundEligibility,
  isIntentExpired,
  PaymentMethodLiteral,
  PaymentStatusLiteral,
  shouldTransitionPaymentStatus,
} from './paymentTransitions';
import {
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from './razorpayCrypto';

export { verifyRazorpaySignature, verifyRazorpayWebhookSignature };

const RAZORPAY_API_BASE = 'https://api.razorpay.com/v1';
const CHECKOUT_INTENT_TTL_MS = 30 * 60 * 1000;

export interface RazorpayOrderCreateResponse {
  keyId: string;
  intentId: string;
  razorpayOrderId: string;
  amountPaise: number;
  amountRupees: number;
  currency: 'INR';
  expiresAt: string;
}

export interface VerifyPaymentResponse {
  order: Order | null;
  pendingCapture: boolean;
  paymentStatus: PaymentStatusLiteral;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  message?: string;
}

export interface ReconciliationSummary {
  dryRun?: boolean;
  scanned: number;
  recoveredOrders: number;
  updatedAuthorized: number;
  markedFailed: number;
  expiredCleaned: number;
  unchanged: number;
  errors: number;
  details: Array<{
    intentId: string;
    razorpayOrderId: string;
    action: string;
    orderNumber?: string;
    razorpayPaymentId?: string;
    amountPaise?: number;
    error?: string;
  }>;
}

interface RazorpayOrderApiResult {
  id: string;
  amount: number;
  currency: string;
  status: string;
}

export interface RazorpayPaymentApiResult {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
  method?: string;
  vpa?: string;
  error_code?: string | null;
  error_description?: string | null;
  created_at?: number;
}

interface RazorpayOrderPaymentsResponse {
  items?: RazorpayPaymentApiResult[];
}

interface RazorpayRefundApiResult {
  id: string;
  payment_id: string;
  amount: number;
  currency?: string;
  status: string;
  created_at?: number;
}

interface SnapshotCustomer {
  fullName: string;
  email: string;
  phone: string;
}

interface SnapshotShippingAddress {
  fullName: string;
  pincode: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  saveAddress?: boolean;
}

interface SnapshotItem {
  productId: string;
  slug?: string;
  shade?: {
    id?: string;
    name?: string;
  };
  quantity: number;
}

export class PaymentsService {
  private getRazorpayCredentials(): { keyId: string; keySecret: string } {
    const keyId = serverEnv.RAZORPAY_KEY_ID;
    const keySecret = serverEnv.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      throw new AppError(
        'Razorpay payment gateway is not configured on the server. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.',
        503,
        'SERVICE_UNAVAILABLE'
      );
    }

    return { keyId, keySecret };
  }

  private buildBasicAuthHeader(keyId: string, keySecret: string): string {
    return `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
  }

  private mapQuoteErrors(err: unknown): never {
    if (err instanceof Error) {
      if (err.message.startsWith('PRODUCT_NOT_FOUND:')) {
        throw new NotFoundError('One or more products in your bag could not be found.');
      }
      if (err.message.startsWith('INSUFFICIENT_STOCK:')) {
        const name = err.message.replace('INSUFFICIENT_STOCK:', '');
        throw new ConflictError(`Insufficient stock available for "${name}".`);
      }
    }
    throw err;
  }

  async expireStaleCheckoutIntents(): Promise<number> {
    const now = new Date();
    const expired = await prisma.checkoutIntent.findMany({
      where: {
        orderCreated: false,
        paymentStatus: {
          in: [PaymentStatus.CREATED, PaymentStatus.PENDING],
        },
        expiresAt: { lt: now },
      },
      select: { id: true, razorpayOrderId: true, amountPaise: true },
      take: 50,
    });

    if (expired.length === 0) {
      return 0;
    }

    const ids = expired.map((item) => item.id);
    const updated = await prisma.checkoutIntent.updateMany({
      where: {
        id: { in: ids },
        orderCreated: false,
        paymentStatus: { in: [PaymentStatus.CREATED, PaymentStatus.PENDING] },
      },
      data: {
        paymentStatus: PaymentStatus.FAILED,
        failureReason: 'Checkout intent expired before payment completion.',
      },
    });

    if (updated.count > 0) {
      await prisma.paymentTransaction.createMany({
        data: expired.map((item) => ({
          checkoutIntentId: item.id,
          eventType: 'INTENT_EXPIRED',
          status: PaymentStatus.FAILED,
          amountPaise: item.amountPaise,
          gatewayReference: item.razorpayOrderId,
          payload: { reason: 'Expired after 30 minutes without payment' },
        })),
      });
    }

    return updated.count;
  }

  private async fetchRazorpayPayment(paymentId: string): Promise<RazorpayPaymentApiResult> {
    const { keyId, keySecret } = this.getRazorpayCredentials();
    const response = await fetch(
      `${RAZORPAY_API_BASE}/payments/${encodeURIComponent(paymentId)}`,
      {
        headers: {
          Authorization: this.buildBasicAuthHeader(keyId, keySecret),
        },
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      logger.error('Failed to fetch payment from Razorpay', {
        paymentId,
        status: response.status,
        body: errText,
      });
      throw new AppError(
        'Unable to verify payment status with Razorpay. Please try again or use payment reconciliation.',
        502,
        'SERVICE_UNAVAILABLE'
      );
    }

    return (await response.json()) as RazorpayPaymentApiResult;
  }

  private async fetchRazorpayOrderPayments(
    razorpayOrderId: string
  ): Promise<RazorpayPaymentApiResult[]> {
    const { keyId, keySecret } = this.getRazorpayCredentials();
    const response = await fetch(
      `${RAZORPAY_API_BASE}/orders/${encodeURIComponent(razorpayOrderId)}/payments`,
      {
        headers: {
          Authorization: this.buildBasicAuthHeader(keyId, keySecret),
        },
      }
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      logger.error('Failed to fetch order payments from Razorpay', {
        razorpayOrderId,
        status: response.status,
        body: errText,
      });
      throw new AppError(
        'Unable to fetch payment attempts from Razorpay.',
        502,
        'SERVICE_UNAVAILABLE'
      );
    }

    const data = (await response.json()) as RazorpayOrderPaymentsResponse;
    return Array.isArray(data.items) ? data.items : [];
  }

  private async attemptCaptureAuthorizedPayment(
    payment: RazorpayPaymentApiResult
  ): Promise<RazorpayPaymentApiResult> {
    if (payment.status !== 'authorized') {
      return payment;
    }

    const { keyId, keySecret } = this.getRazorpayCredentials();
    try {
      const captureRes = await fetch(
        `${RAZORPAY_API_BASE}/payments/${encodeURIComponent(payment.id)}/capture`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: this.buildBasicAuthHeader(keyId, keySecret),
          },
          body: JSON.stringify({
            amount: payment.amount,
            currency: payment.currency || 'INR',
          }),
        }
      );

      if (captureRes.ok) {
        const captured = (await captureRes.json()) as RazorpayPaymentApiResult;
        if (captured.status === 'captured') {
          return captured;
        }
      } else {
        const errBody = await captureRes.text().catch(() => '');
        logger.warn('Razorpay payment capture attempt returned non-200', {
          paymentId: payment.id,
          status: captureRes.status,
          body: errBody,
        });
      }
    } catch (err) {
      logger.warn('Razorpay capture call errored; re-fetching payment status', {
        paymentId: payment.id,
        error: err instanceof Error ? err.message : String(err),
      });
    }

    // Re-fetch authoritative status from Razorpay regardless of capture call outcome
    try {
      return await this.fetchRazorpayPayment(payment.id);
    } catch {
      return payment;
    }
  }

  async createRazorpayOrder(
    userId: string,
    input: RazorpayCheckoutInput
  ): Promise<RazorpayOrderCreateResponse> {
    const { keyId, keySecret } = this.getRazorpayCredentials();

    // Opportunistic cleanup of expired unpaid intents (never affects recent or paid intents)
    await this.expireStaleCheckoutIntents().catch((err) => {
      logger.warn('Stale intent cleanup skipped due to error', {
        error: err instanceof Error ? err.message : String(err),
      });
    });

    let quote;
    try {
      quote = await ordersRepository.calculateOrderQuote({
        items: input.items.map((item) => ({
          productId: item.productId,
          slug: item.slug,
          shadeId: item.shade?.id,
          shadeName: item.shade?.name,
          quantity: item.quantity,
        })),
        paymentMethod: PaymentMethod.UPI,
        couponCode: input.couponCode,
      });
    } catch (err) {
      this.mapQuoteErrors(err);
    }

    if (quote.totalAmountPaise <= 0) {
      throw new ValidationError('Order total must be greater than zero for UPI payment.');
    }

    const receipt = `glow_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
    const response = await fetch(`${RAZORPAY_API_BASE}/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: this.buildBasicAuthHeader(keyId, keySecret),
      },
      body: JSON.stringify({
        amount: quote.totalAmountPaise,
        currency: 'INR',
        receipt,
        payment_capture: 1,
        notes: {
          userId,
          customerEmail: input.customer.email.toLowerCase(),
          paymentMode: 'UPI_AND_QR_ONLY',
        },
      }),
    });

    if (!response.ok) {
      const errText = await response.text().catch(() => '');
      logger.error('Razorpay order creation failed', {
        status: response.status,
        body: errText,
      });
      throw new AppError(
        'Could not initialize Razorpay UPI checkout. Please verify your Razorpay API keys.',
        502,
        'SERVICE_UNAVAILABLE'
      );
    }

    const razorpayOrder = (await response.json()) as RazorpayOrderApiResult;
    const expiresAt = new Date(Date.now() + CHECKOUT_INTENT_TTL_MS);

    const customerSnapshot: SnapshotCustomer = {
      fullName: input.customer.fullName.trim(),
      email: input.customer.email.trim().toLowerCase(),
      phone: input.customer.phone.trim(),
    };

    const shippingAddressSnapshot: SnapshotShippingAddress = {
      fullName: input.shippingAddress.fullName.trim(),
      pincode: input.shippingAddress.pincode.trim(),
      addressLine1: input.shippingAddress.addressLine1.trim(),
      addressLine2: input.shippingAddress.addressLine2?.trim(),
      city: input.shippingAddress.city.trim(),
      state: input.shippingAddress.state.trim(),
      saveAddress: input.shippingAddress.saveAddress,
    };

    const itemsSnapshot: SnapshotItem[] = input.items.map((item) => ({
      productId: item.productId,
      slug: item.slug,
      shade: item.shade
        ? { id: item.shade.id, name: item.shade.name }
        : undefined,
      quantity: item.quantity,
    }));

    const createdIntent = await prisma.checkoutIntent.create({
      data: {
        userId,
        razorpayOrderId: razorpayOrder.id,
        amountPaise: razorpayOrder.amount,
        currency: 'INR',
        customerSnapshot: customerSnapshot as unknown as Prisma.InputJsonValue,
        shippingAddressSnapshot:
          shippingAddressSnapshot as unknown as Prisma.InputJsonValue,
        itemsSnapshot: itemsSnapshot as unknown as Prisma.InputJsonValue,
        couponCode: input.couponCode?.trim() || null,
        discountPaise: quote.discountPaise,
        shippingFeePaise: quote.shippingFeePaise,
        paymentStatus: PaymentStatus.CREATED,
        orderCreated: false,
        expiresAt,
      },
    });

    await prisma.paymentTransaction.create({
      data: {
        checkoutIntentId: createdIntent.id,
        eventType: 'INTENT_CREATED',
        status: PaymentStatus.CREATED,
        amountPaise: razorpayOrder.amount,
        gatewayReference: razorpayOrder.id,
        payload: {
          receipt,
          userId,
          expiresAt: expiresAt.toISOString(),
        },
      },
    });

    return {
      keyId,
      intentId: createdIntent.id,
      razorpayOrderId: razorpayOrder.id,
      amountPaise: razorpayOrder.amount,
      amountRupees: Math.round(razorpayOrder.amount / 100),
      currency: 'INR',
      expiresAt: expiresAt.toISOString(),
    };
  }

  /**
   * Shared idempotent finalization pipeline used by:
   * - Frontend callback verification (/api/v1/payments/razorpay/verify)
   * - Razorpay webhook handler (/api/v1/payments/razorpay/webhook)
   * - Server-side reconciliation (/api/v1/payments/reconcile)
   */
  async finalizePaymentEvent(params: {
    razorpayOrderId: string;
    payment: RazorpayPaymentApiResult;
    source: 'VERIFY' | 'WEBHOOK' | 'RECONCILE';
    eventId?: string;
    razorpaySignature?: string;
    fallbackOrderInput?: RazorpayCheckoutInput;
    fallbackUserId?: string;
  }): Promise<{
    order: Order | null;
    pendingCapture: boolean;
    alreadyCreated: boolean;
    oversold?: boolean;
    autoRefunded?: boolean;
    paymentStatus: PaymentStatusLiteral;
    message?: string;
  }> {
    const { razorpayOrderId, source, eventId, razorpaySignature } = params;
    let payment = params.payment;

    if (payment.order_id && payment.order_id !== razorpayOrderId) {
      throw new ValidationError('Payment order reference mismatch.');
    }

    if (payment.method && payment.method !== 'upi') {
      throw new ValidationError('Only UPI / QR payments are accepted.');
    }

    const intent = await prisma.checkoutIntent.findUnique({
      where: { razorpayOrderId },
    });

    if (
      intent &&
      razorpaySignature &&
      !intent.razorpaySignature &&
      payment.status !== 'captured'
    ) {
      await prisma.checkoutIntent.update({
        where: { id: intent.id },
        data: { razorpaySignature },
      });
    }

    // Fast path: Order already created for this intent or paymentId
    if (intent?.orderCreated && intent.orderId) {
      const existingOrder = await ordersRepository.findByIdOrOrderNumber(intent.orderId);
      if (existingOrder) {
        if (eventId) {
          await this.recordTransactionOnce({
            orderId: existingOrder.id,
            checkoutIntentId: intent.id,
            paymentId: existingOrder.payments[0]?.id,
            eventType: `PAYMENT_IDEMPOTENT_${source}`,
            eventId,
            status: existingOrder.payments[0]?.status ?? PaymentStatus.CAPTURED,
            amountPaise: payment.amount,
            gatewayReference: payment.id,
            payload: { source, status: payment.status },
          });
        }
        return {
          order: mapOrderToDto(existingOrder),
          pendingCapture: false,
          alreadyCreated: true,
          paymentStatus:
            (existingOrder.payments[0]?.status as PaymentStatusLiteral) ?? 'CAPTURED',
        };
      }
    }

    const existingByPayment = await ordersRepository.findPaymentByGatewayReference(
      payment.id
    );
    if (existingByPayment?.order) {
      return {
        order: mapOrderToDto(existingByPayment.order),
        pendingCapture: false,
        alreadyCreated: true,
        paymentStatus: existingByPayment.status as PaymentStatusLiteral,
      };
    }

    // Priority 3: Do NOT treat authorized as captured.
    // Attempt server capture and re-verify authoritative Razorpay status.
    if (payment.status === 'authorized') {
      if (
        intent &&
        shouldTransitionPaymentStatus(
          intent.paymentStatus as PaymentStatusLiteral,
          'AUTHORIZED'
        )
      ) {
        await prisma.checkoutIntent.update({
          where: { id: intent.id },
          data: {
            paymentStatus: PaymentStatus.AUTHORIZED,
            razorpayPaymentId: payment.id,
          },
        });
      }

      await this.recordTransactionOnce({
        checkoutIntentId: intent?.id,
        eventType: `PAYMENT_AUTHORIZED_${source}`,
        eventId: eventId ? `${eventId}:auth` : undefined,
        status: PaymentStatus.AUTHORIZED,
        amountPaise: payment.amount,
        gatewayReference: payment.id,
        payload: {
          razorpayOrderId,
          razorpayPaymentId: payment.id,
          vpa: payment.vpa ?? null,
          source,
        },
      });

      payment = await this.attemptCaptureAuthorizedPayment(payment);

      if (payment.status !== 'captured') {
        return {
          order: null,
          pendingCapture: true,
          alreadyCreated: false,
          paymentStatus: 'AUTHORIZED',
          message:
            'Your UPI payment is authorized and awaiting final bank capture. Your order will auto-confirm once capture completes.',
        };
      }
    }

    if (payment.status === 'failed') {
      const failureReason =
        payment.error_description || payment.error_code || 'Payment failed at gateway';
      if (
        intent &&
        shouldTransitionPaymentStatus(
          intent.paymentStatus as PaymentStatusLiteral,
          'FAILED'
        )
      ) {
        await prisma.checkoutIntent.update({
          where: { id: intent.id },
          data: {
            paymentStatus: PaymentStatus.FAILED,
            razorpayPaymentId: payment.id,
            failureReason,
          },
        });
      }

      await this.recordTransactionOnce({
        checkoutIntentId: intent?.id,
        eventType: `PAYMENT_FAILED_${source}`,
        eventId,
        status: PaymentStatus.FAILED,
        amountPaise: payment.amount,
        gatewayReference: payment.id,
        payload: {
          razorpayOrderId,
          razorpayPaymentId: payment.id,
          errorCode: payment.error_code ?? null,
          errorDescription: payment.error_description ?? null,
          source,
        },
      });

      return {
        order: null,
        pendingCapture: false,
        alreadyCreated: false,
        paymentStatus: intent
          ? (intent.paymentStatus as PaymentStatusLiteral)
          : 'FAILED',
        message: failureReason,
      };
    }

    if (payment.status !== 'captured') {
      if (
        intent &&
        shouldTransitionPaymentStatus(
          intent.paymentStatus as PaymentStatusLiteral,
          'PENDING'
        )
      ) {
        await prisma.checkoutIntent.update({
          where: { id: intent.id },
          data: {
            paymentStatus: PaymentStatus.PENDING,
            razorpayPaymentId: payment.id,
          },
        });
      }
      return {
        order: null,
        pendingCapture: false,
        alreadyCreated: false,
        paymentStatus: 'PENDING',
        message: `Payment is currently in "${payment.status}" state.`,
      };
    }

    // Payment is confirmed 'captured' — resolve snapshot (or fallback input) and validate amount
    let customer: SnapshotCustomer;
    let shippingAddress: SnapshotShippingAddress;
    let items: Array<{
      productId: string;
      slug?: string;
      shadeId?: string;
      shadeName?: string;
      quantity: number;
    }>;
    let couponCode: string | undefined;
    let expectedAmountPaise: number;
    let lockedQuote:
      | {
          subtotalPaise: number;
          discountPaise: number;
          shippingFeePaise: number;
          codFeePaise: number;
          totalAmountPaise: number;
        }
      | undefined;

    if (intent) {
      customer = intent.customerSnapshot as unknown as SnapshotCustomer;
      shippingAddress =
        intent.shippingAddressSnapshot as unknown as SnapshotShippingAddress;
      const snapItems = intent.itemsSnapshot as unknown as SnapshotItem[];
      items = snapItems.map((item) => ({
        productId: item.productId,
        slug: item.slug,
        shadeId: item.shade?.id,
        shadeName: item.shade?.name,
        quantity: item.quantity,
      }));
      couponCode = intent.couponCode ?? undefined;
      expectedAmountPaise = intent.amountPaise;
      lockedQuote = {
        subtotalPaise: Math.max(
          0,
          intent.amountPaise + intent.discountPaise - intent.shippingFeePaise
        ),
        discountPaise: intent.discountPaise,
        shippingFeePaise: intent.shippingFeePaise,
        codFeePaise: 0,
        totalAmountPaise: intent.amountPaise,
      };
    } else if (params.fallbackOrderInput) {
      customer = {
        fullName: params.fallbackOrderInput.customer.fullName.trim(),
        email: params.fallbackOrderInput.customer.email.trim().toLowerCase(),
        phone: params.fallbackOrderInput.customer.phone.trim(),
      };
      shippingAddress = params.fallbackOrderInput.shippingAddress;
      items = params.fallbackOrderInput.items.map((item) => ({
        productId: item.productId,
        slug: item.slug,
        shadeId: item.shade?.id,
        shadeName: item.shade?.name,
        quantity: item.quantity,
      }));
      couponCode = params.fallbackOrderInput.couponCode;

      let quote;
      try {
        quote = await ordersRepository.calculateOrderQuote({
          items,
          paymentMethod: PaymentMethod.UPI,
          couponCode,
        });
      } catch (err) {
        this.mapQuoteErrors(err);
      }
      expectedAmountPaise = quote.totalAmountPaise;
      lockedQuote = quote;
    } else {
      throw new NotFoundError(
        `CheckoutIntent not found for Razorpay order ${razorpayOrderId}.`
      );
    }

    const paidCurrency = (payment.currency || 'INR').toUpperCase();
    if (paidCurrency !== 'INR' || payment.amount !== expectedAmountPaise) {
      const mismatchReason = `MISMATCH: expected ${expectedAmountPaise} INR, received ${payment.amount} ${paidCurrency}`;
      if (intent && !intent.orderCreated) {
        await prisma.checkoutIntent.update({
          where: { id: intent.id },
          data: {
            paymentStatus: PaymentStatus.FAILED,
            razorpayPaymentId: payment.id,
            failureReason: mismatchReason,
          },
        });
      }
      await this.recordTransactionOnce({
        checkoutIntentId: intent?.id,
        eventType: `PAYMENT_AMOUNT_MISMATCH_${source}`,
        eventId: eventId ? `${eventId}:mismatch` : undefined,
        status: 'MISMATCH',
        amountPaise: payment.amount,
        gatewayReference: payment.id,
        payload: {
          razorpayOrderId,
          razorpayPaymentId: payment.id,
          expectedAmountPaise,
          receivedAmountPaise: payment.amount,
          receivedCurrency: paidCurrency,
        },
      });
      await prisma.auditLog.create({
        data: {
          action: 'PAYMENT_MISMATCH_DETECTED',
          entityType: 'CheckoutIntent',
          entityId: intent?.id || razorpayOrderId,
          payload: {
            razorpayOrderId,
            razorpayPaymentId: payment.id,
            expectedAmountPaise,
            receivedAmountPaise: payment.amount,
            receivedCurrency: paidCurrency,
            source,
          },
        },
      });
      throw new ValidationError(
        paidCurrency !== 'INR'
          ? `Payment currency must be INR (received ${paidCurrency}).`
          : 'Paid amount does not match calculated order total.'
      );
    }

    const sanitizedGatewayResponse = {
      razorpayOrderId,
      razorpayPaymentId: payment.id,
      method: payment.method || 'upi',
      vpa: payment.vpa || null,
      status: payment.status,
      source,
    };

    const wasOrderCreatedBefore = Boolean(intent?.orderCreated);

    try {
      const created = await ordersRepository.createOrderInTransaction({
        userId: intent?.userId ?? params.fallbackUserId,
        checkoutIntentId: intent?.id,
        customer,
        shippingAddress,
        items,
        paymentMethod: PaymentMethod.UPI,
        couponCode,
        lockedQuote,
        paymentVerification: {
          gatewayReference: payment.id,
          razorpayOrderId,
          razorpayPaymentId: payment.id,
          razorpaySignature,
          capturedAt: payment.created_at
            ? new Date(payment.created_at * 1000)
            : new Date(),
          eventId,
          source,
          gatewayResponse: sanitizedGatewayResponse,
          paymentStatus: PaymentStatus.CAPTURED,
        },
      });

      return {
        order: mapOrderToDto(created),
        pendingCapture: false,
        alreadyCreated: wasOrderCreatedBefore,
        paymentStatus: 'CAPTURED',
      };
    } catch (err) {
      const prismaCode =
        err instanceof Prisma.PrismaClientKnownRequestError
          ? err.code
          : (err as { code?: string } | null)?.code;
      if (prismaCode === 'P2028') {
        logger.error('Database transaction timeout (P2028) while finalizing payment', {
          code: prismaCode,
          razorpayOrderId,
          razorpayPaymentId: payment.id,
          intentId: intent?.id ?? null,
          source,
        });
        throw new AppError(
          'Order confirmation timed out while saving. Your payment was captured safely — please retry or contact support for reconciliation.',
          503,
          'SERVICE_UNAVAILABLE'
        );
      }
      if (err instanceof Error && err.message.startsWith('INSUFFICIENT_STOCK:')) {
        const productName = err.message.replace('INSUFFICIENT_STOCK:', '');
        return this.handleCapturedOversoldPayment({
          intentId: intent?.id,
          razorpayOrderId,
          payment,
          productName,
          source,
          eventId,
        });
      }
      this.mapQuoteErrors(err);
    }
  }

  private async handleCapturedOversoldPayment(params: {
    intentId?: string;
    razorpayOrderId: string;
    payment: RazorpayPaymentApiResult;
    productName: string;
    source: 'VERIFY' | 'WEBHOOK' | 'RECONCILE';
    eventId?: string;
  }): Promise<{
    order: null;
    pendingCapture: false;
    alreadyCreated: false;
    oversold: true;
    autoRefunded: boolean;
    paymentStatus: PaymentStatusLiteral;
    message: string;
  }> {
    const { intentId, razorpayOrderId, payment, productName, source, eventId } = params;
    let autoRefunded = false;
    let autoRefundId: string | undefined;

    try {
      const { keyId, keySecret } = this.getRazorpayCredentials();
      const refundRes = await fetch(
        `${RAZORPAY_API_BASE}/payments/${encodeURIComponent(payment.id)}/refund`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: this.buildBasicAuthHeader(keyId, keySecret),
          },
          body: JSON.stringify({
            amount: payment.amount,
            speed: 'normal',
            notes: {
              reason: 'OUT_OF_STOCK_AUTO_REFUND',
              razorpayOrderId,
              productName,
            },
          }),
        }
      );

      if (refundRes.ok) {
        const rzpRefund = (await refundRes.json()) as RazorpayRefundApiResult;
        autoRefunded = true;
        autoRefundId = rzpRefund.id;
      } else {
        const errBody = await refundRes.text().catch(() => '');
        logger.error('Auto-refund failed after oversold payment capture', {
          razorpayOrderId,
          paymentId: payment.id,
          status: refundRes.status,
          body: errBody,
        });
      }
    } catch (refundErr) {
      logger.error('Auto-refund threw error after oversold payment capture', {
        razorpayOrderId,
        paymentId: payment.id,
        error: refundErr instanceof Error ? refundErr.message : String(refundErr),
      });
    }

    const nextStatus = autoRefunded ? PaymentStatus.REFUNDED : PaymentStatus.CAPTURED;
    const failureReason = autoRefunded
      ? `OUT_OF_STOCK_AUTO_REFUNDED: "${productName}" sold out (${autoRefundId})`
      : `NEEDS_REFUND: "${productName}" sold out after payment capture`;

    if (intentId) {
      await prisma.checkoutIntent.update({
        where: { id: intentId },
        data: {
          paymentStatus: nextStatus,
          razorpayPaymentId: payment.id,
          orderCreated: false,
          failureReason,
        },
      });
    }

    await this.recordTransactionOnce({
      checkoutIntentId: intentId,
      eventType: autoRefunded
        ? `PAYMENT_OVERSOLD_AUTO_REFUNDED_${source}`
        : `PAYMENT_OVERSOLD_NEEDS_REFUND_${source}`,
      eventId,
      status: autoRefunded ? 'REFUNDED' : 'NEEDS_REFUND',
      amountPaise: payment.amount,
      gatewayReference: autoRefundId || payment.id,
      payload: {
        razorpayOrderId,
        razorpayPaymentId: payment.id,
        productName,
        autoRefundId: autoRefundId ?? null,
      },
    });

    await prisma.auditLog.create({
      data: {
        action: autoRefunded
          ? 'PAYMENT_OVERSOLD_AUTO_REFUNDED'
          : 'PAYMENT_OVERSOLD_NEEDS_REFUND',
        entityType: 'CheckoutIntent',
        entityId: intentId || razorpayOrderId,
        payload: {
          razorpayOrderId,
          razorpayPaymentId: payment.id,
          productName,
          amountPaise: payment.amount,
          autoRefundId: autoRefundId ?? null,
        },
      },
    });

    return {
      order: null,
      pendingCapture: false,
      alreadyCreated: false,
      oversold: true,
      autoRefunded,
      paymentStatus: nextStatus as PaymentStatusLiteral,
      message: autoRefunded
        ? `Insufficient stock available for "${productName}". Your payment has been automatically refunded (${autoRefundId}).`
        : `Insufficient stock available for "${productName}". Your payment is flagged as needs-refund and admin has been notified.`,
    };
  }

  private async recordTransactionOnce(data: {
    paymentId?: string;
    checkoutIntentId?: string;
    orderId?: string;
    eventType: string;
    eventId?: string;
    status: string;
    amountPaise?: number;
    gatewayReference?: string;
    payload?: Prisma.InputJsonValue;
  }) {
    if (data.eventId) {
      const existing = await prisma.paymentTransaction.findUnique({
        where: { eventId: data.eventId },
      });
      if (existing) {
        return existing;
      }
    }

    try {
      return await prisma.paymentTransaction.create({
        data,
      });
    } catch (err) {
      if (
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === 'P2002' &&
        data.eventId
      ) {
        return prisma.paymentTransaction.findUnique({
          where: { eventId: data.eventId },
        });
      }
      throw err;
    }
  }

  async verifyAndCreateOrder(
    userId: string,
    input: VerifyRazorpayPaymentInput
  ): Promise<VerifyPaymentResponse> {
    const { keySecret } = this.getRazorpayCredentials();

    const isValidSig = verifyRazorpaySignature(
      input.razorpayOrderId,
      input.razorpayPaymentId,
      input.razorpaySignature,
      keySecret
    );

    if (!isValidSig) {
      throw new UnauthorizedError('Invalid payment signature verification.');
    }

    const intent = await prisma.checkoutIntent.findUnique({
      where: { razorpayOrderId: input.razorpayOrderId },
    });

    if (intent && intent.userId !== userId) {
      throw new UnauthorizedError('You are not authorized to verify this checkout intent.');
    }

    if (intent?.orderCreated && intent.orderId) {
      const existingOrder = await ordersRepository.findByIdOrOrderNumber(intent.orderId);
      if (existingOrder) {
        return {
          order: mapOrderToDto(existingOrder),
          pendingCapture: false,
          paymentStatus:
            (existingOrder.payments[0]?.status as PaymentStatusLiteral) ?? 'CAPTURED',
          razorpayOrderId: input.razorpayOrderId,
          razorpayPaymentId: input.razorpayPaymentId,
        };
      }
    }

    const existingPayment = await ordersRepository.findPaymentByGatewayReference(
      input.razorpayPaymentId
    );
    if (existingPayment?.order) {
      return {
        order: mapOrderToDto(existingPayment.order),
        pendingCapture: false,
        paymentStatus: existingPayment.status as PaymentStatusLiteral,
        razorpayOrderId: input.razorpayOrderId,
        razorpayPaymentId: input.razorpayPaymentId,
      };
    }

    const paymentDetails = await this.fetchRazorpayPayment(input.razorpayPaymentId);

    const result = await this.finalizePaymentEvent({
      razorpayOrderId: input.razorpayOrderId,
      payment: paymentDetails,
      source: 'VERIFY',
      razorpaySignature: input.razorpaySignature,
      fallbackOrderInput: input.orderInput,
      fallbackUserId: userId,
    });

    if (result.oversold) {
      throw new ConflictError(
        result.message ||
          'Product sold out before order confirmation. Refund / admin review initiated.'
      );
    }

    if (result.paymentStatus === 'FAILED') {
      throw new ValidationError(
        result.message || 'Payment failed at gateway. No order was placed.'
      );
    }

    if (result.pendingCapture) {
      return {
        order: null,
        pendingCapture: true,
        paymentStatus: result.paymentStatus,
        razorpayOrderId: input.razorpayOrderId,
        razorpayPaymentId: input.razorpayPaymentId,
        message: result.message,
      };
    }

    if (!result.order) {
      throw new ValidationError(
        result.message || `Payment was not completed (status: ${paymentDetails.status}).`
      );
    }

    return {
      order: result.order,
      pendingCapture: false,
      paymentStatus: result.paymentStatus,
      razorpayOrderId: input.razorpayOrderId,
      razorpayPaymentId: input.razorpayPaymentId,
    };
  }

  async handleRazorpayWebhook(
    rawBody: string,
    signature: string,
    eventId?: string
  ): Promise<{
    received: true;
    duplicate?: boolean;
    event?: string;
    eventId?: string;
    recoveredOrderNumber?: string;
  }> {
    const webhookSecret = serverEnv.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
      throw new AppError(
        'Razorpay webhook secret is not configured on the server.',
        503,
        'SERVICE_UNAVAILABLE'
      );
    }

    const isValid = verifyRazorpayWebhookSignature(rawBody, signature, webhookSecret);
    if (!isValid) {
      throw new UnauthorizedError('Invalid webhook signature.');
    }

    const resolvedEventId =
      eventId?.trim() ||
      `body_${crypto.createHash('sha256').update(rawBody).digest('hex').slice(0, 32)}`;

    const existingEvent = await prisma.paymentTransaction.findUnique({
      where: { eventId: resolvedEventId },
    });
    if (existingEvent) {
      return {
        received: true,
        duplicate: true,
        eventId: resolvedEventId,
      };
    }

    let payloadJson: {
      event?: string;
      payload?: {
        payment?: { entity?: RazorpayPaymentApiResult };
        order?: { entity?: RazorpayOrderApiResult };
        refund?: { entity?: RazorpayRefundApiResult };
      };
    };

    try {
      payloadJson = JSON.parse(rawBody);
    } catch {
      throw new ValidationError('Invalid JSON webhook payload.');
    }

    const eventName = payloadJson.event || 'unknown';
    const paymentEntity = payloadJson.payload?.payment?.entity;
    const orderEntity = payloadJson.payload?.order?.entity;
    const refundEntity = payloadJson.payload?.refund?.entity;

    logger.info('Processing verified Razorpay webhook event', {
      eventName,
      eventId: resolvedEventId,
      paymentId: paymentEntity?.id,
      orderId: paymentEntity?.order_id || orderEntity?.id,
      refundId: refundEntity?.id,
    });

    if (eventName === 'payment.authorized' && paymentEntity?.order_id) {
      const outcome = await this.finalizePaymentEvent({
        razorpayOrderId: paymentEntity.order_id,
        payment: { ...paymentEntity, status: 'authorized' },
        source: 'WEBHOOK',
        eventId: resolvedEventId,
      });
      return {
        received: true,
        event: eventName,
        eventId: resolvedEventId,
        recoveredOrderNumber: outcome.order?.id,
      };
    }

    if (eventName === 'payment.captured' && paymentEntity?.order_id) {
      const outcome = await this.finalizePaymentEvent({
        razorpayOrderId: paymentEntity.order_id,
        payment: { ...paymentEntity, status: 'captured' },
        source: 'WEBHOOK',
        eventId: resolvedEventId,
      });
      return {
        received: true,
        event: eventName,
        eventId: resolvedEventId,
        recoveredOrderNumber: outcome.order?.id,
      };
    }

    if (eventName === 'order.paid') {
      const rzpOrderId = orderEntity?.id || paymentEntity?.order_id;
      if (rzpOrderId) {
        let capturedPayment =
          paymentEntity && paymentEntity.status === 'captured' ? paymentEntity : undefined;
        if (!capturedPayment) {
          const attempts = await this.fetchRazorpayOrderPayments(rzpOrderId).catch(
            () => [] as RazorpayPaymentApiResult[]
          );
          capturedPayment = attempts.find((p) => p.status === 'captured');
        }
        if (capturedPayment) {
          const outcome = await this.finalizePaymentEvent({
            razorpayOrderId: rzpOrderId,
            payment: { ...capturedPayment, order_id: rzpOrderId, status: 'captured' },
            source: 'WEBHOOK',
            eventId: resolvedEventId,
          });
          return {
            received: true,
            event: eventName,
            eventId: resolvedEventId,
            recoveredOrderNumber: outcome.order?.id,
          };
        }
      }
    }

    if (eventName === 'payment.failed' && paymentEntity?.order_id) {
      await this.finalizePaymentEvent({
        razorpayOrderId: paymentEntity.order_id,
        payment: { ...paymentEntity, status: 'failed' },
        source: 'WEBHOOK',
        eventId: resolvedEventId,
      });
      return {
        received: true,
        event: eventName,
        eventId: resolvedEventId,
      };
    }

    if (
      (eventName === 'refund.created' ||
        eventName === 'refund.processed' ||
        eventName === 'refund.failed') &&
      refundEntity
    ) {
      await this.handleRefundWebhookEvent(eventName, refundEntity, resolvedEventId);
      return {
        received: true,
        event: eventName,
        eventId: resolvedEventId,
      };
    }

    // Record unhandled / informational event safely for idempotency
    await this.recordTransactionOnce({
      eventType: `WEBHOOK_${eventName.toUpperCase()}`,
      eventId: resolvedEventId,
      status: 'IGNORED',
      gatewayReference: paymentEntity?.id || orderEntity?.id || refundEntity?.id,
      payload: payloadJson as unknown as Prisma.InputJsonValue,
    });

    return {
      received: true,
      event: eventName,
      eventId: resolvedEventId,
    };
  }

  private async handleRefundWebhookEvent(
    eventName: 'refund.created' | 'refund.processed' | 'refund.failed',
    refundEntity: RazorpayRefundApiResult,
    eventId: string
  ): Promise<void> {
    const payment = await prisma.payment.findFirst({
      where: {
        OR: [
          { razorpayPaymentId: refundEntity.payment_id },
          { gatewayReference: refundEntity.payment_id },
        ],
      },
    });

    if (!payment) {
      await this.recordTransactionOnce({
        eventType: `WEBHOOK_${eventName.toUpperCase()}_UNMATCHED`,
        eventId,
        status: refundEntity.status,
        amountPaise: refundEntity.amount,
        gatewayReference: refundEntity.id,
        payload: refundEntity as unknown as Prisma.InputJsonValue,
      });
      return;
    }

    const mappedRefundStatus: RefundStatus =
      eventName === 'refund.processed' || refundEntity.status === 'processed'
        ? RefundStatus.PROCESSED
        : eventName === 'refund.failed' || refundEntity.status === 'failed'
          ? RefundStatus.FAILED
          : RefundStatus.INITIATED;

    await prisma.$transaction(async (tx) => {
      const existingRefund = await tx.refund.findUnique({
        where: { razorpayRefundId: refundEntity.id },
      });

      if (existingRefund) {
        // Never regress a PROCESSED refund back to INITIATED or FAILED
        if (existingRefund.status !== RefundStatus.PROCESSED) {
          await tx.refund.update({
            where: { id: existingRefund.id },
            data: {
              status: mappedRefundStatus,
              gatewayResponse: refundEntity as unknown as Prisma.InputJsonValue,
            },
          });
        }
      } else {
        await tx.refund.create({
          data: {
            paymentId: payment.id,
            orderId: payment.orderId,
            razorpayRefundId: refundEntity.id,
            amountPaise: refundEntity.amount,
            currency: refundEntity.currency || 'INR',
            status: mappedRefundStatus,
            gatewayResponse: refundEntity as unknown as Prisma.InputJsonValue,
          },
        });
      }

      await this.syncPaymentRefundSummaryInTx(tx, payment.id, payment.amountPaise);

      await tx.paymentTransaction.create({
        data: {
          paymentId: payment.id,
          orderId: payment.orderId,
          eventType: eventName.toUpperCase().replace('.', '_'),
          eventId,
          status: mappedRefundStatus,
          amountPaise: refundEntity.amount,
          gatewayReference: refundEntity.id,
          payload: refundEntity as unknown as Prisma.InputJsonValue,
        },
      });
    });
  }

  private async syncPaymentRefundSummaryInTx(
    tx: Prisma.TransactionClient,
    paymentId: string,
    totalAmountPaise: number
  ) {
    const allRefunds = await tx.refund.findMany({
      where: { paymentId },
    });

    const processedTotal = allRefunds
      .filter((r) => r.status === RefundStatus.PROCESSED)
      .reduce((sum, r) => sum + r.amountPaise, 0);
    const hasInitiated = allRefunds.some((r) => r.status === RefundStatus.INITIATED);
    const hasOnlyFailed =
      allRefunds.length > 0 && allRefunds.every((r) => r.status === RefundStatus.FAILED);

    const derived = deriveRefundStatusFromTotals(
      totalAmountPaise,
      processedTotal,
      hasInitiated,
      hasOnlyFailed
    );

    await tx.payment.update({
      where: { id: paymentId },
      data: {
        refundedAmountPaise: processedTotal,
        refundStatus: derived.refundStatus as RefundStatus,
        status: derived.paymentStatus as PaymentStatus,
      },
    });
  }

  async initiateRefund(
    orderIdOrNumber: string,
    adminUserId: string,
    input: InitiateRefundInput
  ): Promise<Order> {
    const { keyId, keySecret } = this.getRazorpayCredentials();
    const order = await ordersRepository.findByIdOrOrderNumber(orderIdOrNumber);
    if (!order) {
      throw new NotFoundError('Order not found.');
    }

    const payment =
      order.payments.find((p) => p.method === PaymentMethod.UPI) ?? order.payments[0];
    if (!payment) {
      throw new NotFoundError('No payment record found for this order.');
    }

    // Reserve an atomic in-flight refund lock inside a DB transaction BEFORE calling Razorpay
    const requestedAmountPaiseFinal =
      input.amountRupees !== undefined ? Math.round(input.amountRupees * 100) : undefined;
    const { lockedRefundId, approvedAmountPaise, rzpPaymentId } =
      await prisma.$transaction(async (tx) => {
        const txRefunds = await tx.refund.findMany({
          where: { paymentId: payment.id },
        });

        if (txRefunds.some((r) => r.status === RefundStatus.INITIATED)) {
          throw new ConflictError(
            'A refund request is already in progress for this payment. Wait for it to process or reconcile.'
          );
        }

        const txCommitted = txRefunds
          .filter((r) => r.status === RefundStatus.PROCESSED)
          .reduce((sum, r) => sum + r.amountPaise, 0);

        const txEligibility = evaluateRefundEligibility({
          paymentMethod: payment.method as PaymentMethodLiteral,
          paymentStatus: payment.status as PaymentStatusLiteral,
          hasRazorpayPaymentId: Boolean(payment.razorpayPaymentId || payment.gatewayReference),
          totalAmountPaise: payment.amountPaise,
          alreadyRefundedPaise: txCommitted,
          requestedAmountPaise: requestedAmountPaiseFinal,
        });

        if (!txEligibility.eligible) {
          throw new ValidationError(txEligibility.reason || 'Payment is not eligible for refund.');
        }

        const resolvedRzpPaymentId = payment.razorpayPaymentId || payment.gatewayReference;
        if (!resolvedRzpPaymentId) {
          throw new ValidationError('Missing Razorpay Payment ID on payment record.');
        }

        const lockRow = await tx.refund.create({
          data: {
            paymentId: payment.id,
            orderId: order.id,
            razorpayRefundId: `lock_${crypto.randomUUID()}`,
            amountPaise: txEligibility.refundAmountPaise,
            currency: 'INR',
            status: RefundStatus.INITIATED,
            reason: input.reason || null,
            initiatedBy: adminUserId,
          },
        });

        return {
          lockedRefundId: lockRow.id,
          approvedAmountPaise: txEligibility.refundAmountPaise,
          rzpPaymentId: resolvedRzpPaymentId,
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    let rzpRefund: RazorpayRefundApiResult;
    try {
      const refundRes = await fetch(
        `${RAZORPAY_API_BASE}/payments/${encodeURIComponent(rzpPaymentId)}/refund`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: this.buildBasicAuthHeader(keyId, keySecret),
          },
          body: JSON.stringify({
            amount: approvedAmountPaise,
            speed: 'normal',
            notes: {
              orderId: order.id,
              orderNumber: order.orderNumber,
              reason: input.reason || 'Admin initiated refund',
              initiatedBy: adminUserId,
            },
          }),
        }
      );

      if (!refundRes.ok) {
        const errText = await refundRes.text().catch(() => '');
        logger.error('Razorpay refund creation failed', {
          orderId: order.id,
          rzpPaymentId,
          status: refundRes.status,
          body: errText,
        });
        throw new AppError(
          'Razorpay rejected the refund request. Please check payment status in Razorpay dashboard.',
          502,
          'SERVICE_UNAVAILABLE'
        );
      }

      rzpRefund = (await refundRes.json()) as RazorpayRefundApiResult;
    } catch (gatewayErr) {
      await prisma.$transaction(async (tx) => {
        await tx.refund.update({
          where: { id: lockedRefundId },
          data: { status: RefundStatus.FAILED },
        });
        await this.syncPaymentRefundSummaryInTx(tx, payment.id, payment.amountPaise);
      });
      throw gatewayErr;
    }

    const refundStatus: RefundStatus =
      rzpRefund.status === 'processed' ? RefundStatus.PROCESSED : RefundStatus.INITIATED;

    await prisma.$transaction(async (tx) => {
      await tx.refund.update({
        where: { id: lockedRefundId },
        data: {
          razorpayRefundId: rzpRefund.id,
          amountPaise: rzpRefund.amount ?? approvedAmountPaise,
          currency: rzpRefund.currency || 'INR',
          status: refundStatus,
          reason: input.reason || null,
          initiatedBy: adminUserId,
          gatewayResponse: rzpRefund as unknown as Prisma.InputJsonValue,
        },
      });

      await this.syncPaymentRefundSummaryInTx(tx, payment.id, payment.amountPaise);

      await tx.paymentTransaction.create({
        data: {
          paymentId: payment.id,
          orderId: order.id,
          eventType:
            refundStatus === RefundStatus.PROCESSED
              ? 'REFUND_PROCESSED_ADMIN'
              : 'REFUND_INITIATED_ADMIN',
          status: refundStatus,
          amountPaise: rzpRefund.amount ?? approvedAmountPaise,
          gatewayReference: rzpRefund.id,
          payload: {
            reason: input.reason || null,
            initiatedBy: adminUserId,
            razorpayRefundId: rzpRefund.id,
            status: rzpRefund.status,
          },
        },
      });

      await tx.auditLog.create({
        data: {
          userId: adminUserId,
          action: 'ORDER_REFUND_INITIATED',
          entityType: 'Order',
          entityId: order.id,
          payload: {
            razorpayRefundId: rzpRefund.id,
            amountPaise: rzpRefund.amount ?? approvedAmountPaise,
            status: refundStatus,
            reason: input.reason || null,
          },
        },
      });
    });

    const refreshed = await ordersRepository.findByIdOrOrderNumber(order.id);
    if (!refreshed) {
      throw new NotFoundError('Order not found after refund.');
    }
    return mapOrderToDto(refreshed);
  }

  async reconcilePendingIntents(
    input: ReconcilePaymentsInput = {},
    actorUserId?: string
  ): Promise<ReconciliationSummary> {
    const limit = input.limit ?? 25;
    const isDryRun = Boolean(input.dryRun);
    const where: Prisma.CheckoutIntentWhereInput = input.razorpayOrderId
      ? { razorpayOrderId: input.razorpayOrderId }
      : {
          orderCreated: false,
          paymentStatus: {
            in: [
              PaymentStatus.CREATED,
              PaymentStatus.PENDING,
              PaymentStatus.AUTHORIZED,
              PaymentStatus.CAPTURED,
            ],
          },
        };

    const intents = await prisma.checkoutIntent.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
    });

    const summary: ReconciliationSummary = {
      ...(isDryRun ? { dryRun: true } : {}),
      scanned: intents.length,
      recoveredOrders: 0,
      updatedAuthorized: 0,
      markedFailed: 0,
      expiredCleaned: 0,
      unchanged: 0,
      errors: 0,
      details: [],
    };

    for (const intent of intents) {
      try {
        if (intent.orderCreated && intent.orderId) {
          summary.unchanged += 1;
          summary.details.push({
            intentId: intent.id,
            razorpayOrderId: intent.razorpayOrderId,
            action: 'ALREADY_LINKED_ORDER',
            orderNumber: intent.orderId,
          });
          continue;
        }

        const attempts = await this.fetchRazorpayOrderPayments(intent.razorpayOrderId);
        const captured = attempts.find(
          (p) =>
            p.status === 'captured' &&
            Boolean(p.id) &&
            (!p.order_id || p.order_id === intent.razorpayOrderId)
        );

        if (captured) {
          if (isDryRun) {
            const existingByPayment = await ordersRepository.findPaymentByGatewayReference(
              captured.id
            );
            if (existingByPayment?.order) {
              summary.unchanged += 1;
              summary.details.push({
                intentId: intent.id,
                razorpayOrderId: intent.razorpayOrderId,
                razorpayPaymentId: captured.id,
                amountPaise: captured.amount,
                action: 'ALREADY_RECOVERED',
                orderNumber: existingByPayment.order.id,
              });
              continue;
            }

            const paidCurrency = (captured.currency || 'INR').toUpperCase();
            const isMethodValid = !captured.method || captured.method === 'upi';
            const isAmountValid =
              paidCurrency === 'INR' && captured.amount === intent.amountPaise;

            if (!isMethodValid || !isAmountValid) {
              summary.errors += 1;
              summary.details.push({
                intentId: intent.id,
                razorpayOrderId: intent.razorpayOrderId,
                razorpayPaymentId: captured.id,
                amountPaise: captured.amount,
                action: 'DRY_RUN_PAYMENT_MISMATCH',
                error: !isMethodValid
                  ? `Unsupported payment method: ${captured.method}`
                  : `Expected ${intent.amountPaise} INR, received ${captured.amount} ${paidCurrency}`,
              });
            } else {
              summary.recoveredOrders += 1;
              summary.details.push({
                intentId: intent.id,
                razorpayOrderId: intent.razorpayOrderId,
                razorpayPaymentId: captured.id,
                amountPaise: captured.amount,
                action: 'WOULD_RECOVER_CAPTURED_ORDER',
              });
            }
            continue;
          }

          const outcome = await this.finalizePaymentEvent({
            razorpayOrderId: intent.razorpayOrderId,
            payment: captured,
            source: 'RECONCILE',
          });

          if (outcome.oversold) {
            summary.errors += 1;
            summary.details.push({
              intentId: intent.id,
              razorpayOrderId: intent.razorpayOrderId,
              razorpayPaymentId: captured.id,
              amountPaise: captured.amount,
              action: outcome.autoRefunded
                ? 'OVERSOLD_AUTO_REFUNDED'
                : 'OVERSOLD_NEEDS_REFUND',
              error: outcome.message,
            });
          } else if (outcome.order && !outcome.alreadyCreated) {
            summary.recoveredOrders += 1;
            summary.details.push({
              intentId: intent.id,
              razorpayOrderId: intent.razorpayOrderId,
              razorpayPaymentId: captured.id,
              amountPaise: captured.amount,
              action: 'RECOVERED_CAPTURED_ORDER',
              orderNumber: outcome.order.id,
            });
          } else {
            summary.unchanged += 1;
            summary.details.push({
              intentId: intent.id,
              razorpayOrderId: intent.razorpayOrderId,
              razorpayPaymentId: captured.id,
              amountPaise: captured.amount,
              action: 'ALREADY_RECOVERED',
              orderNumber: outcome.order?.id,
            });
          }
          continue;
        }

        const authorized = attempts.find((p) => p.status === 'authorized');
        if (authorized) {
          if (isDryRun) {
            summary.updatedAuthorized += 1;
            summary.details.push({
              intentId: intent.id,
              razorpayOrderId: intent.razorpayOrderId,
              razorpayPaymentId: authorized.id,
              amountPaise: authorized.amount,
              action: 'WOULD_ATTEMPT_CAPTURE_AUTHORIZED',
            });
            continue;
          }

          const outcome = await this.finalizePaymentEvent({
            razorpayOrderId: intent.razorpayOrderId,
            payment: authorized,
            source: 'RECONCILE',
          });

          if (outcome.order) {
            summary.recoveredOrders += 1;
            summary.details.push({
              intentId: intent.id,
              razorpayOrderId: intent.razorpayOrderId,
              action: 'CAPTURED_AND_RECOVERED_AUTHORIZED',
              orderNumber: outcome.order.id,
            });
          } else {
            summary.updatedAuthorized += 1;
            summary.details.push({
              intentId: intent.id,
              razorpayOrderId: intent.razorpayOrderId,
              action: 'AWAITING_CAPTURE',
            });
          }
          continue;
        }

        const latestFailed = attempts.find((p) => p.status === 'failed');
        if (latestFailed && attempts.every((p) => p.status === 'failed')) {
          if (
            shouldTransitionPaymentStatus(
              intent.paymentStatus as PaymentStatusLiteral,
              'FAILED'
            )
          ) {
            if (isDryRun) {
              summary.markedFailed += 1;
              summary.details.push({
                intentId: intent.id,
                razorpayOrderId: intent.razorpayOrderId,
                razorpayPaymentId: latestFailed.id,
                action: 'WOULD_MARK_FAILED',
              });
              continue;
            }
            await prisma.checkoutIntent.update({
              where: { id: intent.id },
              data: {
                paymentStatus: PaymentStatus.FAILED,
                razorpayPaymentId: latestFailed.id,
                failureReason:
                  latestFailed.error_description ||
                  latestFailed.error_code ||
                  'Payment attempt failed at Razorpay',
              },
            });
            await prisma.paymentTransaction.create({
              data: {
                checkoutIntentId: intent.id,
                eventType: 'RECONCILED_FAILED',
                status: PaymentStatus.FAILED,
                amountPaise: latestFailed.amount,
                gatewayReference: latestFailed.id,
                payload: {
                  actorUserId: actorUserId ?? 'SYSTEM',
                  errorCode: latestFailed.error_code ?? null,
                },
              },
            });
            summary.markedFailed += 1;
            summary.details.push({
              intentId: intent.id,
              razorpayOrderId: intent.razorpayOrderId,
              action: 'MARKED_FAILED',
            });
          } else {
            summary.unchanged += 1;
          }
          continue;
        }

        if (attempts.length === 0 && isIntentExpired(intent.expiresAt)) {
          if (isDryRun) {
            summary.expiredCleaned += 1;
            summary.details.push({
              intentId: intent.id,
              razorpayOrderId: intent.razorpayOrderId,
              action: 'WOULD_MARK_EXPIRED',
            });
            continue;
          }
          await prisma.checkoutIntent.update({
            where: { id: intent.id },
            data: {
              paymentStatus: PaymentStatus.FAILED,
              failureReason: 'Checkout intent expired with no payment attempts.',
            },
          });
          await prisma.paymentTransaction.create({
            data: {
              checkoutIntentId: intent.id,
              eventType: 'RECONCILED_EXPIRED',
              status: PaymentStatus.FAILED,
              amountPaise: intent.amountPaise,
              gatewayReference: intent.razorpayOrderId,
              payload: { actorUserId: actorUserId ?? 'SYSTEM' },
            },
          });
          summary.expiredCleaned += 1;
          summary.details.push({
            intentId: intent.id,
            razorpayOrderId: intent.razorpayOrderId,
            action: 'MARKED_EXPIRED',
          });
          continue;
        }

        summary.unchanged += 1;
        summary.details.push({
          intentId: intent.id,
          razorpayOrderId: intent.razorpayOrderId,
          action: 'UNCHANGED',
        });
      } catch (err) {
        summary.errors += 1;
        const message = err instanceof Error ? err.message : String(err);
        logger.error('Reconciliation failed for checkout intent', {
          intentId: intent.id,
          razorpayOrderId: intent.razorpayOrderId,
          error: message,
        });
        summary.details.push({
          intentId: intent.id,
          razorpayOrderId: intent.razorpayOrderId,
          action: 'ERROR',
          error: message,
        });
      }
    }

    if (actorUserId && !isDryRun) {
      await prisma.auditLog.create({
        data: {
          userId: actorUserId,
          action: 'PAYMENTS_RECONCILED',
          entityType: 'CheckoutIntent',
          entityId: input.razorpayOrderId || 'batch',
          payload: {
            scanned: summary.scanned,
            recoveredOrders: summary.recoveredOrders,
            updatedAuthorized: summary.updatedAuthorized,
            markedFailed: summary.markedFailed,
            expiredCleaned: summary.expiredCleaned,
            errors: summary.errors,
          },
        },
      });
    }

    return summary;
  }
}

export const paymentsService = new PaymentsService();
