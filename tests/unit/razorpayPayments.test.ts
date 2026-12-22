import crypto from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PaymentMethod, PaymentStatus, RefundStatus, OrderStatus } from '@prisma/client';
import { checkoutFormSchema } from '@/features/checkout/schemas/checkoutSchema';
import {
  verifyRazorpaySignature,
  verifyRazorpayWebhookSignature,
} from '@/server/modules/payments/razorpayCrypto';
import {
  applyMonotonicPaymentStatus,
  deriveRefundStatusFromTotals,
  evaluateRefundEligibility,
  isIntentExpired,
  shouldTransitionPaymentStatus,
} from '@/server/modules/payments/paymentTransitions';
import { PaymentsService } from '@/server/modules/payments/payments.service';
import { ordersService } from '@/server/modules/orders/orders.service';

// ---------------------------------------------------------------------------
// In-Memory Relational Store Backing Prisma & OrdersRepository Mocks
// ---------------------------------------------------------------------------
interface MemIntent {
  id: string;
  userId: string;
  razorpayOrderId: string;
  amountPaise: number;
  currency: string;
  customerSnapshot: unknown;
  shippingAddressSnapshot: unknown;
  itemsSnapshot: unknown;
  couponCode: string | null;
  discountPaise: number;
  shippingFeePaise: number;
  paymentStatus: PaymentStatus;
  razorpayPaymentId: string | null;
  razorpaySignature: string | null;
  failureReason: string | null;
  orderCreated: boolean;
  orderId: string | null;
  expiresAt: Date;
  createdAt: Date;
}

interface MemPayment {
  id: string;
  orderId: string;
  amountPaise: number;
  method: PaymentMethod;
  status: PaymentStatus;
  refundStatus: RefundStatus;
  refundedAmountPaise: number;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  gatewayReference: string | null;
  gatewayResponse: unknown;
  capturedAt: Date | null;
  createdAt: Date;
}

interface MemRefund {
  id: string;
  paymentId: string;
  orderId: string;
  razorpayRefundId: string;
  amountPaise: number;
  currency: string;
  status: RefundStatus;
  reason: string | null;
  initiatedBy: string | null;
  gatewayResponse: unknown;
  createdAt: Date;
}

interface MemTxLog {
  id: string;
  paymentId?: string | null;
  checkoutIntentId?: string | null;
  orderId?: string | null;
  eventType: string;
  eventId?: string | null;
  status: string;
  amountPaise?: number | null;
  gatewayReference?: string | null;
  payload?: unknown;
  createdAt: Date;
}

interface MemOrder {
  id: string;
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  subtotalPaise: number;
  discountPaise: number;
  shippingFeePaise: number;
  codFeePaise: number;
  totalAmountPaise: number;
  paymentMethod: PaymentMethod;
  couponCode: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: unknown;
  estimatedDelivery: Date;
  trackingNumber: string | null;
  createdAt: Date;
  items: Array<{
    id: string;
    variantId: string | null;
    productTitle: string;
    variantTitle: string | null;
    sku: string;
    pricePaise: number;
    quantity: number;
    totalPaise: number;
    thumbnailUrl: string | null;
    variant: null;
  }>;
  statusHistory: Array<{
    id: string;
    orderId: string;
    status: OrderStatus;
    note: string | null;
    createdAt: Date;
  }>;
}

const mem = {
  stock: 10,
  unitPricePaise: 120000,
  intents: [] as MemIntent[],
  orders: [] as MemOrder[],
  payments: [] as MemPayment[],
  refunds: [] as MemRefund[],
  transactions: [] as MemTxLog[],
  audits: [] as Array<{ action: string; entityId?: string; payload?: unknown }>,
};

function hydrateOrder(o: MemOrder) {
  return {
    ...o,
    payments: mem.payments.filter((p) => p.orderId === o.id),
    refunds: mem.refunds.filter((r) => r.orderId === o.id),
    paymentTransactions: mem.transactions.filter((t) => t.orderId === o.id),
    checkoutIntent:
      mem.intents.find((i) => i.orderId === o.id)
        ? {
          id: mem.intents.find((i) => i.orderId === o.id)!.id,
          razorpayOrderId: mem.intents.find((i) => i.orderId === o.id)!.razorpayOrderId,
          paymentStatus: mem.intents.find((i) => i.orderId === o.id)!.paymentStatus,
          expiresAt: mem.intents.find((i) => i.orderId === o.id)!.expiresAt,
        }
        : null,
  };
}

const TEST_KEY_SECRET = 'rzp_test_secret_key_12345';
const TEST_WEBHOOK_SECRET = 'whsec_test_secret_67890';

vi.mock('server-only', () => ({}));
vi.mock('bcryptjs', () => ({
  default: { hash: async () => 'hashed_pw', compare: async () => true },
}));
vi.mock('@/server/config/env', () => ({
  serverEnv: {
    RAZORPAY_KEY_ID: 'rzp_test_key_id',
    RAZORPAY_KEY_SECRET: 'rzp_test_secret_key_12345',
    RAZORPAY_WEBHOOK_SECRET: 'whsec_test_secret_67890',
  },
}));

function makeTxClient() {
  return {
    checkoutIntent: {
      findUnique: async ({ where }: { where: { id?: string; razorpayOrderId?: string } }) =>
        mem.intents.find(
          (i) =>
            (where.id && i.id === where.id) ||
            (where.razorpayOrderId && i.razorpayOrderId === where.razorpayOrderId)
        ) || null,
      findMany: async ({ where }: { where: Record<string, unknown> }) => {
        return mem.intents.filter((i) => {
          if (where.razorpayOrderId && i.razorpayOrderId !== where.razorpayOrderId)
            return false;
          if (where.orderCreated !== undefined && i.orderCreated !== where.orderCreated)
            return false;
          if (
            where.paymentStatus &&
            typeof where.paymentStatus === 'object' &&
            'in' in (where.paymentStatus as Record<string, unknown>)
          ) {
            const allowed = (where.paymentStatus as { in: PaymentStatus[] }).in;
            if (!allowed.includes(i.paymentStatus)) return false;
          }
          if (
            where.expiresAt &&
            typeof where.expiresAt === 'object' &&
            'lt' in (where.expiresAt as Record<string, unknown>)
          ) {
            const lt = (where.expiresAt as { lt: Date }).lt;
            if (!(i.expiresAt < lt)) return false;
          }
          return true;
        });
      },
      create: async ({ data }: { data: Partial<MemIntent> }) => {
        if (mem.intents.some((i) => i.razorpayOrderId === data.razorpayOrderId)) {
          throw new Error('Duplicate razorpayOrderId');
        }
        const created: MemIntent = {
          id: `intent_${mem.intents.length + 1}`,
          userId: data.userId!,
          razorpayOrderId: data.razorpayOrderId!,
          amountPaise: data.amountPaise!,
          currency: data.currency || 'INR',
          customerSnapshot: data.customerSnapshot,
          shippingAddressSnapshot: data.shippingAddressSnapshot,
          itemsSnapshot: data.itemsSnapshot,
          couponCode: data.couponCode ?? null,
          discountPaise: data.discountPaise ?? 0,
          shippingFeePaise: data.shippingFeePaise ?? 0,
          paymentStatus: data.paymentStatus ?? PaymentStatus.CREATED,
          razorpayPaymentId: null,
          razorpaySignature: null,
          failureReason: null,
          orderCreated: false,
          orderId: null,
          expiresAt: data.expiresAt!,
          createdAt: new Date(),
        };
        mem.intents.push(created);
        return created;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id?: string; razorpayOrderId?: string };
        data: Partial<MemIntent>;
      }) => {
        const idx = mem.intents.findIndex(
          (i) =>
            (where.id && i.id === where.id) ||
            (where.razorpayOrderId && i.razorpayOrderId === where.razorpayOrderId)
        );
        if (idx === -1) throw new Error('Intent not found');
        mem.intents[idx] = { ...mem.intents[idx], ...data };
        return mem.intents[idx];
      },
      updateMany: async ({
        where,
        data,
      }: {
        where: Record<string, unknown>;
        data: Partial<MemIntent>;
      }) => {
        let count = 0;
        for (const intent of mem.intents) {
          if (where.id && typeof where.id === 'string' && intent.id !== where.id) continue;
          if (
            where.id &&
            typeof where.id === 'object' &&
            'in' in (where.id as Record<string, unknown>) &&
            !(where.id as { in: string[] }).in.includes(intent.id)
          ) {
            continue;
          }
          if (where.orderCreated !== undefined && intent.orderCreated !== where.orderCreated)
            continue;
          Object.assign(intent, data);
          count += 1;
        }
        return { count };
      },
    },
    payment: {
      findFirst: async ({ where }: { where: Record<string, unknown> }) => {
        if (Array.isArray(where.OR)) {
          return (
            mem.payments.find((p) =>
              (where.OR as Array<Record<string, unknown>>).some(
                (cond) =>
                  (cond.razorpayPaymentId && p.razorpayPaymentId === cond.razorpayPaymentId) ||
                  (cond.gatewayReference && p.gatewayReference === cond.gatewayReference)
              )
            ) || null
          );
        }
        return null;
      },
      update: async ({
        where,
        data,
      }: {
        where: { id: string };
        data: Partial<MemPayment>;
      }) => {
        const p = mem.payments.find((item) => item.id === where.id);
        if (!p) throw new Error('Payment not found');
        Object.assign(p, data);
        return p;
      },
    },
    refund: {
      findMany: async ({ where }: { where: { paymentId: string } }) =>
        mem.refunds.filter((r) => r.paymentId === where.paymentId),
      findUnique: async ({ where }: { where: { razorpayRefundId: string } }) =>
        mem.refunds.find((r) => r.razorpayRefundId === where.razorpayRefundId) || null,
      create: async ({ data }: { data: Partial<MemRefund> }) => {
        if (mem.refunds.some((r) => r.razorpayRefundId === data.razorpayRefundId)) {
          throw new Error('Duplicate razorpayRefundId');
        }
        const created: MemRefund = {
          id: `ref_${mem.refunds.length + 1}`,
          paymentId: data.paymentId!,
          orderId: data.orderId!,
          razorpayRefundId: data.razorpayRefundId!,
          amountPaise: data.amountPaise!,
          currency: data.currency || 'INR',
          status: data.status || RefundStatus.INITIATED,
          reason: data.reason ?? null,
          initiatedBy: data.initiatedBy ?? null,
          gatewayResponse: data.gatewayResponse ?? null,
          createdAt: new Date(),
        };
        mem.refunds.push(created);
        return created;
      },
      update: async ({ where, data }: { where: { id: string }; data: Partial<MemRefund> }) => {
        const r = mem.refunds.find((item) => item.id === where.id);
        if (!r) throw new Error('Refund not found');
        Object.assign(r, data);
        return r;
      },
    },
    paymentTransaction: {
      findUnique: async ({ where }: { where: { eventId?: string } }) =>
        where.eventId
          ? mem.transactions.find((t) => t.eventId === where.eventId) || null
          : null,
      create: async ({ data }: { data: Partial<MemTxLog> }) => {
        if (data.eventId && mem.transactions.some((t) => t.eventId === data.eventId)) {
          throw new Error('Duplicate eventId');
        }
        const created: MemTxLog = {
          id: `tx_${mem.transactions.length + 1}`,
          paymentId: data.paymentId ?? null,
          checkoutIntentId: data.checkoutIntentId ?? null,
          orderId: data.orderId ?? null,
          eventType: data.eventType!,
          eventId: data.eventId ?? null,
          status: data.status!,
          amountPaise: data.amountPaise ?? null,
          gatewayReference: data.gatewayReference ?? null,
          payload: data.payload,
          createdAt: new Date(),
        };
        mem.transactions.push(created);
        return created;
      },
      createMany: async ({ data }: { data: Array<Partial<MemTxLog>> }) => {
        for (const item of data) {
          mem.transactions.push({
            id: `tx_${mem.transactions.length + 1}`,
            paymentId: item.paymentId ?? null,
            checkoutIntentId: item.checkoutIntentId ?? null,
            orderId: item.orderId ?? null,
            eventType: item.eventType!,
            eventId: item.eventId ?? null,
            status: item.status!,
            amountPaise: item.amountPaise ?? null,
            gatewayReference: item.gatewayReference ?? null,
            payload: item.payload,
            createdAt: new Date(),
          });
        }
        return { count: data.length };
      },
    },
    auditLog: {
      create: async ({
        data,
      }: {
        data: { action: string; entityId?: string; payload?: unknown };
      }) => {
        mem.audits.push(data);
        return data;
      },
    },
  };
}

vi.mock('@/server/db/prisma', () => {
  const client = makeTxClient();
  return {
    prisma: {
      ...client,
      $transaction: async <T>(fn: (tx: typeof client) => Promise<T>): Promise<T> =>
        fn(client),
    },
  };
});

vi.mock('@/server/modules/orders/orders.repository', () => ({
  OrdersRepository: class { },
  ordersRepository: {
    findAll: async (userEmail?: string) =>
      mem.orders
        .filter((o) => !userEmail || o.customerEmail === userEmail.toLowerCase())
        .map(hydrateOrder),
    findByIdOrOrderNumber: async (idOrNumber: string) => {
      const clean = idOrNumber.replace(/^#/, '');
      const found = mem.orders.find((o) => o.id === idOrNumber || o.orderNumber === clean);
      return found ? hydrateOrder(found) : null;
    },
    findPaymentByGatewayReference: async (ref: string) => {
      const p = mem.payments.find(
        (item) => item.gatewayReference === ref || item.razorpayPaymentId === ref
      );
      if (!p) return null;
      const o = mem.orders.find((ord) => ord.id === p.orderId);
      return o ? { ...p, order: hydrateOrder(o) } : { ...p, order: null };
    },
    calculateOrderQuote: async ({
      items,
      couponCode,
    }: {
      items: Array<{ quantity: number }>;
      couponCode?: string;
    }) => {
      const qty = items.reduce((s, it) => s + it.quantity, 0);
      if (qty > mem.stock) {
        throw new Error('INSUFFICIENT_STOCK:Silk Matte Lipstick');
      }
      const subtotalPaise = qty * mem.unitPricePaise;
      const discountPaise = couponCode === 'GLOW10' ? Math.round(subtotalPaise * 0.1) : 0;
      const totalAmountPaise = subtotalPaise - discountPaise;
      return {
        subtotalPaise,
        discountPaise,
        shippingFeePaise: 0,
        codFeePaise: 0,
        totalAmountPaise,
      };
    },
    createOrderInTransaction: async (params: {
      userId?: string;
      checkoutIntentId?: string;
      customer: { fullName: string; email: string; phone: string };
      shippingAddress: unknown;
      items: Array<{ productId: string; quantity: number }>;
      paymentMethod: PaymentMethod;
      couponCode?: string;
      paymentVerification?: {
        gatewayReference: string;
        razorpayOrderId?: string;
        razorpayPaymentId?: string;
        capturedAt?: Date;
        eventId?: string;
        source?: string;
        gatewayResponse: unknown;
        paymentStatus: PaymentStatus;
      };
    }) => {
      let claimedIntent: MemIntent | undefined;
      if (params.checkoutIntentId) {
        const intent = mem.intents.find((i) => i.id === params.checkoutIntentId);
        if (intent && intent.orderCreated && intent.orderId) {
          const existing = mem.orders.find((o) => o.id === intent.orderId)!;
          return hydrateOrder(existing);
        }
        if (intent) {
          intent.orderCreated = true;
          claimedIntent = intent;
        }
      }

      if (params.paymentVerification?.razorpayPaymentId) {
        const dupPay = mem.payments.find(
          (p) => p.razorpayPaymentId === params.paymentVerification!.razorpayPaymentId
        );
        if (dupPay) {
          return hydrateOrder(mem.orders.find((o) => o.id === dupPay.orderId)!);
        }
      }

      const qty = params.items.reduce((s, it) => s + it.quantity, 0);
      await Promise.resolve(); // yield so parallel Promise.all checkouts truly interleave
      // Atomic conditional stock decrement (matches PostgreSQL updateMany WHERE quantity >= qty)
      if (mem.stock < qty) {
        if (claimedIntent) claimedIntent.orderCreated = false;
        throw new Error('INSUFFICIENT_STOCK:Silk Matte Lipstick');
      }
      mem.stock -= qty;

      const subtotalPaise = qty * mem.unitPricePaise;
      const discountPaise =
        params.couponCode === 'GLOW10' ? Math.round(subtotalPaise * 0.1) : 0;
      const totalAmountPaise = subtotalPaise - discountPaise;

      const orderId = `ord_${mem.orders.length + 1}`;
      const orderNumber = `GL-${20000 + mem.orders.length + 1}`;
      const isGateway = Boolean(params.paymentVerification);
      const order: MemOrder = {
        id: orderId,
        orderNumber,
        userId: params.userId || 'usr_1',
        status: isGateway ? OrderStatus.CONFIRMED : OrderStatus.PLACED,
        subtotalPaise,
        discountPaise,
        shippingFeePaise: 0,
        codFeePaise: 0,
        totalAmountPaise,
        paymentMethod: params.paymentMethod,
        couponCode: params.couponCode || null,
        customerName: params.customer.fullName,
        customerEmail: params.customer.email.toLowerCase(),
        customerPhone: params.customer.phone,
        shippingAddress: params.shippingAddress,
        estimatedDelivery: new Date(Date.now() + 3 * 86400_000),
        trackingNumber: null,
        createdAt: new Date(),
        items: params.items.map((it, i) => ({
          id: `oi_${orderId}_${i}`,
          variantId: `var_${i}`,
          productTitle: 'Silk Matte Lipstick',
          variantTitle: 'Rosewood',
          sku: 'GL-LIP-01',
          pricePaise: mem.unitPricePaise,
          quantity: it.quantity,
          totalPaise: mem.unitPricePaise * it.quantity,
          thumbnailUrl: null,
          variant: null,
        })),
        statusHistory: [
          {
            id: `sh_${orderId}`,
            orderId,
            status: isGateway ? OrderStatus.CONFIRMED : OrderStatus.PLACED,
            note: isGateway ? 'Paid via UPI' : 'COD Order',
            createdAt: new Date(),
          },
        ],
      };
      mem.orders.push(order);

      const paymentStatus =
        params.paymentVerification?.paymentStatus ?? PaymentStatus.PENDING;
      const payment: MemPayment = {
        id: `pay_rec_${mem.payments.length + 1}`,
        orderId,
        amountPaise: totalAmountPaise,
        method: params.paymentMethod,
        status: paymentStatus,
        refundStatus: RefundStatus.NONE,
        refundedAmountPaise: 0,
        razorpayOrderId: params.paymentVerification?.razorpayOrderId || null,
        razorpayPaymentId: params.paymentVerification?.razorpayPaymentId || null,
        gatewayReference: params.paymentVerification?.gatewayReference || null,
        gatewayResponse: params.paymentVerification?.gatewayResponse || null,
        capturedAt:
          paymentStatus === PaymentStatus.CAPTURED
            ? params.paymentVerification?.capturedAt || new Date()
            : null,
        createdAt: new Date(),
      };
      mem.payments.push(payment);

      if (params.checkoutIntentId) {
        const intent = mem.intents.find((i) => i.id === params.checkoutIntentId);
        if (intent) {
          intent.orderId = orderId;
          intent.orderCreated = true;
          intent.paymentStatus = paymentStatus;
          intent.razorpayPaymentId = payment.razorpayPaymentId;
        }
      }

      mem.transactions.push({
        id: `tx_${mem.transactions.length + 1}`,
        paymentId: payment.id,
        checkoutIntentId: params.checkoutIntentId || null,
        orderId,
        eventType: isGateway
          ? `PAYMENT_CAPTURED_${params.paymentVerification?.source ?? 'VERIFY'}`
          : 'COD_ORDER_CREATED',
        eventId: params.paymentVerification?.eventId || null,
        status: paymentStatus,
        amountPaise: totalAmountPaise,
        gatewayReference: params.paymentVerification?.gatewayReference || null,
        createdAt: new Date(),
      });

      return hydrateOrder(order);
    },
  },
}));

// Mocks are hoisted above static imports by Vitest

function signCheckout(razorpayOrderId: string, razorpayPaymentId: string): string {
  return crypto
    .createHmac('sha256', TEST_KEY_SECRET)
    .update(`${razorpayOrderId}|${razorpayPaymentId}`)
    .digest('hex');
}

function signWebhook(body: string): string {
  return crypto
    .createHmac('sha256', TEST_WEBHOOK_SECRET)
    .update(body)
    .digest('hex');
}

const sampleCheckoutInput = {
  customer: {
    fullName: 'Aisha Kapoor',
    email: 'aisha.k@example.com',
    phone: '9876543210',
  },
  shippingAddress: {
    fullName: 'Aisha Kapoor',
    pincode: '400001',
    addressLine1: '101 Marine Drive',
    city: 'Mumbai',
    state: 'Maharashtra',
    saveAddress: true,
  },
  items: [{ productId: 'prod_1', quantity: 2 }],
};

describe('Checkout Schema & Razorpay Crypto', () => {
  it('accepts upi and cod while rejecting card and netbanking', () => {
    const validBase = {
      contact: { email: 'aisha.k@example.com', mobileNumber: '9876543210', whatsappUpdates: true },
      shippingAddress: sampleCheckoutInput.shippingAddress,
    };
    expect(checkoutFormSchema.safeParse({ ...validBase, paymentMethod: 'upi' }).success).toBe(true);
    expect(checkoutFormSchema.safeParse({ ...validBase, paymentMethod: 'cod' }).success).toBe(true);
    expect(checkoutFormSchema.safeParse({ ...validBase, paymentMethod: 'card' }).success).toBe(false);
    expect(checkoutFormSchema.safeParse({ ...validBase, paymentMethod: 'netbanking' }).success).toBe(false);
  });

  it('verifies checkout & webhook HMAC signatures accurately', () => {
    const sig = signCheckout('order_1', 'pay_1');
    expect(verifyRazorpaySignature('order_1', 'pay_1', sig, TEST_KEY_SECRET)).toBe(true);
    expect(verifyRazorpaySignature('order_1', 'pay_bad', sig, TEST_KEY_SECRET)).toBe(false);

    const raw = JSON.stringify({ event: 'payment.captured' });
    const wSig = signWebhook(raw);
    expect(verifyRazorpayWebhookSignature(raw, wSig, TEST_WEBHOOK_SECRET)).toBe(true);
    expect(verifyRazorpayWebhookSignature('{"event":"tampered"}', wSig, TEST_WEBHOOK_SECRET)).toBe(false);
  });
});

describe('Payment State Transitions & Refund Eligibility Helpers', () => {
  it('enforces monotonic transitions so CAPTURED/REFUNDED never regress', () => {
    expect(shouldTransitionPaymentStatus('CREATED', 'AUTHORIZED')).toBe(true);
    expect(shouldTransitionPaymentStatus('AUTHORIZED', 'CAPTURED')).toBe(true);
    expect(shouldTransitionPaymentStatus('CAPTURED', 'AUTHORIZED')).toBe(false);
    expect(shouldTransitionPaymentStatus('CAPTURED', 'FAILED')).toBe(false);
    expect(shouldTransitionPaymentStatus('CAPTURED', 'REFUNDED')).toBe(true);
    expect(shouldTransitionPaymentStatus('REFUNDED', 'CAPTURED')).toBe(false);
    expect(applyMonotonicPaymentStatus('CAPTURED', 'FAILED')).toBe('CAPTURED');
  });

  it('derives refund statuses and expiry accurately', () => {
    expect(deriveRefundStatusFromTotals(10000, 10000, false, false)).toEqual({
      paymentStatus: 'REFUNDED',
      refundStatus: 'PROCESSED',
    });
    expect(deriveRefundStatusFromTotals(10000, 4000, false, false)).toEqual({
      paymentStatus: 'CAPTURED',
      refundStatus: 'PARTIAL',
    });
    expect(isIntentExpired(new Date(Date.now() - 1000))).toBe(true);
    expect(isIntentExpired(new Date(Date.now() + 60_000))).toBe(false);

    const codEval = evaluateRefundEligibility({
      paymentMethod: 'COD',
      paymentStatus: 'PENDING',
      hasRazorpayPaymentId: false,
      totalAmountPaise: 10000,
      alreadyRefundedPaise: 0,
    });
    expect(codEval.eligible).toBe(false);
  });
});

describe('Priority 1-7: Complete Razorpay Payment Scenarios (16 Scenarios)', () => {
  let service: InstanceType<typeof PaymentsService>;

  beforeEach(() => {
    mem.stock = 10;
    mem.unitPricePaise = 120000;
    mem.intents = [];
    mem.orders = [];
    mem.payments = [];
    mem.refunds = [];
    mem.transactions = [];
    mem.audits = [];
    service = new PaymentsService();
    vi.restoreAllMocks();
  });

  const mockFetchSequence = (
    handler: (url: string, init?: RequestInit) => Promise<{ ok: boolean; status: number; json: () => Promise<unknown>; text: () => Promise<string> }>
  ) => {
    vi.stubGlobal('fetch', vi.fn(handler));
  };

  it('1. Successful UPI payment creates CheckoutIntent before gateway, then verifies & creates Order atomically', async () => {
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'order_rzp_1', amount: 240000, currency: 'INR', status: 'created' }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_1',
          order_id: 'order_rzp_1',
          amount: 240000,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
          vpa: 'aisha@oksbi',
        }),
        text: async () => '',
      };
    });

    const intentRes = await service.createRazorpayOrder('usr_1', sampleCheckoutInput);
    expect(intentRes.razorpayOrderId).toBe('order_rzp_1');
    expect(mem.intents).toHaveLength(1);
    expect(mem.intents[0].paymentStatus).toBe(PaymentStatus.CREATED);
    expect(mem.intents[0].orderCreated).toBe(false);
    // Inventory MUST NOT decrement at CheckoutIntent creation (Scenario 12)
    expect(mem.stock).toBe(10);

    const verifyRes = await service.verifyAndCreateOrder('usr_1', {
      razorpayOrderId: 'order_rzp_1',
      razorpayPaymentId: 'pay_rzp_1',
      razorpaySignature: signCheckout('order_rzp_1', 'pay_rzp_1'),
    });

    expect(verifyRes.pendingCapture).toBe(false);
    expect(verifyRes.paymentStatus).toBe('CAPTURED');
    expect(verifyRes.order?.paymentStatus).toBe('CAPTURED');
    expect(verifyRes.order?.paymentInfo?.razorpayPaymentId).toBe('pay_rzp_1');
    expect(mem.orders).toHaveLength(1);
    expect(mem.intents[0].orderCreated).toBe(true);
    expect(mem.stock).toBe(8);
  });

  it('2 & 10. Failed UPI payment updates intent to FAILED, creates no Order, and rejects verification', async () => {
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'order_rzp_fail', amount: 240000, currency: 'INR', status: 'created' }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_fail',
          order_id: 'order_rzp_fail',
          amount: 240000,
          currency: 'INR',
          status: 'failed',
          method: 'upi',
          error_code: 'BAD_REQUEST_ERROR',
          error_description: 'Insufficient funds in UPI account',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);
    await expect(
      service.verifyAndCreateOrder('usr_1', {
        razorpayOrderId: 'order_rzp_fail',
        razorpayPaymentId: 'pay_rzp_fail',
        razorpaySignature: signCheckout('order_rzp_fail', 'pay_rzp_fail'),
      })
    ).rejects.toThrow(/Insufficient funds/i);

    expect(mem.intents[0].paymentStatus).toBe(PaymentStatus.FAILED);
    expect(mem.intents[0].orderCreated).toBe(false);
    expect(mem.orders).toHaveLength(0);
    expect(mem.stock).toBe(10);
  });

  it('3. Customer closes browser after paying: Webhook or Reconciliation auto-recovers captured Order', async () => {
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'order_rzp_closed', amount: 240000, currency: 'INR', status: 'created' }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          items: [
            {
              id: 'pay_rzp_closed',
              order_id: 'order_rzp_closed',
              amount: 240000,
              currency: 'INR',
              status: 'captured',
              method: 'upi',
            },
          ],
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);
    expect(mem.orders).toHaveLength(0);

    const summary = await service.reconcilePendingIntents({}, 'admin_1');
    expect(summary.recoveredOrders).toBe(1);
    expect(mem.orders).toHaveLength(1);
    expect(mem.intents[0].orderCreated).toBe(true);
    expect(mem.stock).toBe(8);
  });

  it('4. Network failure during verification throws 502 while preserving intent for webhook/reconcile recovery', async () => {
    let failPaymentFetch = true;
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'order_rzp_net', amount: 240000, currency: 'INR', status: 'created' }),
          text: async () => '',
        };
      }
      if (failPaymentFetch) {
        return { ok: false, status: 504, json: async () => ({}), text: async () => 'Gateway timeout' };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          items: [
            {
              id: 'pay_rzp_net',
              order_id: 'order_rzp_net',
              amount: 240000,
              currency: 'INR',
              status: 'captured',
              method: 'upi',
            },
          ],
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);
    await expect(
      service.verifyAndCreateOrder('usr_1', {
        razorpayOrderId: 'order_rzp_net',
        razorpayPaymentId: 'pay_rzp_net',
        razorpaySignature: signCheckout('order_rzp_net', 'pay_rzp_net'),
      })
    ).rejects.toThrow(/Unable to verify payment status/i);

    failPaymentFetch = false;
    const summary = await service.reconcilePendingIntents({ razorpayOrderId: 'order_rzp_net' });
    expect(summary.recoveredOrders).toBe(1);
    expect(mem.orders).toHaveLength(1);
  });

  it('5. Webhook arrives BEFORE frontend verification: creates Order once; verify returns same Order without double stock deduction', async () => {
    mockFetchSequence(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ id: 'order_rzp_race1', amount: 240000, currency: 'INR', status: 'created' }),
      text: async () => '',
    }));

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);

    const webhookBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_rzp_race1',
            order_id: 'order_rzp_race1',
            amount: 240000,
            currency: 'INR',
            status: 'captured',
            method: 'upi',
          },
        },
      },
    });
    const whRes = await service.handleRazorpayWebhook(
      webhookBody,
      signWebhook(webhookBody),
      'evt_before_verify'
    );
    expect(whRes.recoveredOrderNumber).toBe('#GL-20001');
    expect(mem.stock).toBe(8);

    const verifyRes = await service.verifyAndCreateOrder('usr_1', {
      razorpayOrderId: 'order_rzp_race1',
      razorpayPaymentId: 'pay_rzp_race1',
      razorpaySignature: signCheckout('order_rzp_race1', 'pay_rzp_race1'),
    });
    expect(verifyRes.order?.id).toBe('#GL-20001');
    expect(mem.orders).toHaveLength(1);
    expect(mem.stock).toBe(8);
  });

  it('6 & 7 & 10b & 11. Webhook AFTER verify, Duplicate Webhook, Out-of-order Failed Webhook after Captured, and Duplicate Payment Attempt', async () => {
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'order_rzp_after', amount: 240000, currency: 'INR', status: 'created' }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_after',
          order_id: 'order_rzp_after',
          amount: 240000,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);
    const v1 = await service.verifyAndCreateOrder('usr_1', {
      razorpayOrderId: 'order_rzp_after',
      razorpayPaymentId: 'pay_rzp_after',
      razorpaySignature: signCheckout('order_rzp_after', 'pay_rzp_after'),
    });
    expect(v1.order?.id).toBe('#GL-20001');

    // Scenario 11: Duplicate payment attempt with same payment/order ID returns same order cleanly
    const vDup = await service.verifyAndCreateOrder('usr_1', {
      razorpayOrderId: 'order_rzp_after',
      razorpayPaymentId: 'pay_rzp_after',
      razorpaySignature: signCheckout('order_rzp_after', 'pay_rzp_after'),
    });
    expect(vDup.order?.id).toBe('#GL-20001');
    expect(mem.orders).toHaveLength(1);
    expect(mem.stock).toBe(8);

    // Scenario 6: Webhook arrives AFTER verification
    const capturedBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_rzp_after',
            order_id: 'order_rzp_after',
            amount: 240000,
            currency: 'INR',
            status: 'captured',
            method: 'upi',
          },
        },
      },
    });
    await service.handleRazorpayWebhook(capturedBody, signWebhook(capturedBody), 'evt_after_1');
    expect(mem.orders).toHaveLength(1);
    expect(mem.stock).toBe(8);

    // Scenario 7: Duplicate webhook with same eventId is ignored
    const dupWh = await service.handleRazorpayWebhook(
      capturedBody,
      signWebhook(capturedBody),
      'evt_after_1'
    );
    expect(dupWh.duplicate).toBe(true);

    // Scenario 10b: Delayed out-of-order payment.failed webhook NEVER regresses CAPTURED payment
    const delayedFailBody = JSON.stringify({
      event: 'payment.failed',
      payload: {
        payment: {
          entity: {
            id: 'pay_rzp_after',
            order_id: 'order_rzp_after',
            amount: 240000,
            currency: 'INR',
            status: 'failed',
            method: 'upi',
          },
        },
      },
    });
    await service.handleRazorpayWebhook(
      delayedFailBody,
      signWebhook(delayedFailBody),
      'evt_delayed_fail'
    );
    expect(mem.intents[0].paymentStatus).toBe(PaymentStatus.CAPTURED);
    expect(mem.payments[0].status).toBe(PaymentStatus.CAPTURED);
  });

  it('8 & 9. Delayed AUTHORIZED payment never confirms prematurely; later capture confirms Order', async () => {
    let stage: 'authorized' | 'captured' = 'authorized';
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'order_rzp_auth', amount: 240000, currency: 'INR', status: 'created' }),
          text: async () => '',
        };
      }
      if (url.includes('/capture')) {
        return {
          ok: stage === 'captured',
          status: stage === 'captured' ? 200 : 400,
          json: async () => ({
            id: 'pay_rzp_auth',
            order_id: 'order_rzp_auth',
            amount: 240000,
            currency: 'INR',
            status: stage,
            method: 'upi',
          }),
          text: async () => 'Capture deferred',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_auth',
          order_id: 'order_rzp_auth',
          amount: 240000,
          currency: 'INR',
          status: stage,
          method: 'upi',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);

    // Scenario 8: Verify when still authorized (and capture fails/defers) -> pendingCapture=true, NO Order created!
    const authRes = await service.verifyAndCreateOrder('usr_1', {
      razorpayOrderId: 'order_rzp_auth',
      razorpayPaymentId: 'pay_rzp_auth',
      razorpaySignature: signCheckout('order_rzp_auth', 'pay_rzp_auth'),
    });
    expect(authRes.pendingCapture).toBe(true);
    expect(authRes.paymentStatus).toBe('AUTHORIZED');
    expect(authRes.order).toBeNull();
    expect(mem.intents[0].paymentStatus).toBe(PaymentStatus.AUTHORIZED);
    expect(mem.orders).toHaveLength(0);
    expect(mem.stock).toBe(10);

    // Scenario 9: Payment is later captured via webhook -> order confirms & stock decrements
    stage = 'captured';
    const capturedBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_rzp_auth',
            order_id: 'order_rzp_auth',
            amount: 240000,
            currency: 'INR',
            status: 'captured',
            method: 'upi',
          },
        },
      },
    });
    const whRes = await service.handleRazorpayWebhook(
      capturedBody,
      signWebhook(capturedBody),
      'evt_auth_captured'
    );
    expect(whRes.recoveredOrderNumber).toBe('#GL-20001');
    expect(mem.intents[0].paymentStatus).toBe(PaymentStatus.CAPTURED);
    expect(mem.stock).toBe(8);
  });

  it('13 & 14 & 15 & 16. COD order, Full refund, Partial refund, and Admin sanitized payment DTO', async () => {
    // Scenario 13: COD Order
    const codOrder = await ordersService.createOrder({
      ...sampleCheckoutInput,
      paymentMethod: 'cod',
    });
    expect(codOrder.paymentMethod).toBe('cod');
    expect(codOrder.paymentStatus).toBe('PENDING');
    await expect(
      service.initiateRefund(codOrder.id, 'admin_1', {})
    ).rejects.toThrow(/Cash on Delivery/i);

    // Create two captured UPI orders for Full & Partial refund tests
    let counter = 0;
    mockFetchSequence(async (url, init) => {
      if (url.endsWith('/orders')) {
        counter += 1;
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: `order_ref_${counter}`, amount: 240000, currency: 'INR', status: 'created' }),
          text: async () => '',
        };
      }
      if (url.includes('/refund')) {
        const body = JSON.parse((init?.body as string) || '{}');
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: `rfnd_${crypto.randomBytes(4).toString('hex')}`,
            payment_id: url.includes('pay_ref_1') ? 'pay_ref_1' : 'pay_ref_2',
            amount: body.amount,
            currency: 'INR',
            status: 'processed',
          }),
          text: async () => '',
        };
      }
      const pId = url.includes('pay_ref_1') ? 'pay_ref_1' : 'pay_ref_2';
      const oId = pId === 'pay_ref_1' ? 'order_ref_1' : 'order_ref_2';
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: pId,
          order_id: oId,
          amount: 240000,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);
    const upi1 = (
      await service.verifyAndCreateOrder('usr_1', {
        razorpayOrderId: 'order_ref_1',
        razorpayPaymentId: 'pay_ref_1',
        razorpaySignature: signCheckout('order_ref_1', 'pay_ref_1'),
      })
    ).order!;

    // Scenario 14: Full refund
    const afterFullRefund = await service.initiateRefund(upi1.id, 'admin_1', {
      reason: 'Customer cancelled before dispatch',
    });
    expect(afterFullRefund.paymentStatus).toBe('REFUNDED');
    expect(afterFullRefund.paymentInfo?.refundStatus).toBe('PROCESSED');
    expect(afterFullRefund.paymentInfo?.refundedAmount).toBe(2400);
    // Rejects second refund after full refund
    await expect(service.initiateRefund(upi1.id, 'admin_1', {})).rejects.toThrow(
      /already been fully refunded/i
    );

    // Scenario 15: Partial refund
    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);
    const upi2 = (
      await service.verifyAndCreateOrder('usr_1', {
        razorpayOrderId: 'order_ref_2',
        razorpayPaymentId: 'pay_ref_2',
        razorpaySignature: signCheckout('order_ref_2', 'pay_ref_2'),
      })
    ).order!;

    const afterPartial = await service.initiateRefund(upi2.id, 'admin_1', {
      amountRupees: 1000,
      reason: 'Partial item return',
    });
    expect(afterPartial.paymentStatus).toBe('CAPTURED');
    expect(afterPartial.paymentInfo?.refundStatus).toBe('PARTIAL');
    expect(afterPartial.paymentInfo?.refundedAmount).toBe(1000);
    // Rejects over-refund > remaining balance (1400)
    await expect(
      service.initiateRefund(upi2.id, 'admin_1', { amountRupees: 1500 })
    ).rejects.toThrow(/exceeds remaining captured balance/i);

    // Scenario 16: Verify sanitized payment DTO has no secrets/signatures
    const adminList = await ordersService.listOrders();
    const syncedUpi2 = adminList.find((o) => o.id === upi2.id)!;
    const serialized = JSON.stringify(syncedUpi2);
    expect(serialized).not.toContain(TEST_KEY_SECRET);
    expect(serialized).not.toContain('razorpaySignature');
    expect(syncedUpi2.paymentInfo?.razorpayPaymentId).toBe('pay_ref_2');
    expect(syncedUpi2.paymentInfo?.refunds).toHaveLength(1);
    expect(syncedUpi2.paymentInfo?.transactions.length).toBeGreaterThanOrEqual(2);
  });

  it('17. Rejects invalid signatures on both frontend verification and webhook endpoints', async () => {
    mockFetchSequence(async () => ({
      ok: true,
      status: 200,
      json: async () => ({ id: 'order_rzp_sig', amount: 240000, currency: 'INR', status: 'created' }),
      text: async () => '',
    }));

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);

    await expect(
      service.verifyAndCreateOrder('usr_1', {
        razorpayOrderId: 'order_rzp_sig',
        razorpayPaymentId: 'pay_rzp_sig',
        razorpaySignature: '0'.repeat(64),
      })
    ).rejects.toThrow(/Invalid payment signature/i);

    const webhookBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_rzp_sig',
            order_id: 'order_rzp_sig',
            amount: 240000,
            currency: 'INR',
            status: 'captured',
            method: 'upi',
          },
        },
      },
    });
    await expect(
      service.handleRazorpayWebhook(webhookBody, 'tampered_sig', 'evt_bad_sig')
    ).rejects.toThrow(/Invalid webhook signature/i);

    expect(mem.orders).toHaveLength(0);
    expect(mem.stock).toBe(10);
  });

  it('18. Rejects incorrect paid amount in both verification and webhook recovery', async () => {
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'order_rzp_amt', amount: 240000, currency: 'INR', status: 'created' }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_amt',
          order_id: 'order_rzp_amt',
          amount: 100, // tampered / underpaid 1 INR instead of 2400 INR
          currency: 'INR',
          status: 'captured',
          method: 'upi',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);

    await expect(
      service.verifyAndCreateOrder('usr_1', {
        razorpayOrderId: 'order_rzp_amt',
        razorpayPaymentId: 'pay_rzp_amt',
        razorpaySignature: signCheckout('order_rzp_amt', 'pay_rzp_amt'),
      })
    ).rejects.toThrow(/Paid amount does not match/i);

    const webhookBody = JSON.stringify({
      event: 'payment.captured',
      payload: {
        payment: {
          entity: {
            id: 'pay_rzp_amt',
            order_id: 'order_rzp_amt',
            amount: 100,
            currency: 'INR',
            status: 'captured',
            method: 'upi',
          },
        },
      },
    });
    await expect(
      service.handleRazorpayWebhook(webhookBody, signWebhook(webhookBody), 'evt_bad_amt')
    ).rejects.toThrow(/Paid amount does not match/i);

    expect(mem.orders).toHaveLength(0);
    expect(mem.stock).toBe(10);
  });

  it('19. Rejects cross-user intent verification and non-UPI payment methods', async () => {
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ id: 'order_rzp_sec', amount: 240000, currency: 'INR', status: 'created' }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_card',
          order_id: 'order_rzp_sec',
          amount: 240000,
          currency: 'INR',
          status: 'captured',
          method: 'card',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_owner', sampleCheckoutInput);

    // Different authenticated user cannot verify usr_owner's CheckoutIntent
    await expect(
      service.verifyAndCreateOrder('usr_attacker', {
        razorpayOrderId: 'order_rzp_sec',
        razorpayPaymentId: 'pay_rzp_card',
        razorpaySignature: signCheckout('order_rzp_sec', 'pay_rzp_card'),
      })
    ).rejects.toThrow(/not authorized/i);

    // Even valid owner cannot complete checkout with a non-UPI payment method
    await expect(
      service.verifyAndCreateOrder('usr_owner', {
        razorpayOrderId: 'order_rzp_sec',
        razorpayPaymentId: 'pay_rzp_card',
        razorpaySignature: signCheckout('order_rzp_sec', 'pay_rzp_card'),
      })
    ).rejects.toThrow(/Only UPI \/ QR payments are accepted/i);

    expect(mem.orders).toHaveLength(0);
    expect(mem.stock).toBe(10);
  });

  it('20. Concurrency (P0 #1): stock = 1 with two simultaneous checkouts lets only one succeed, never goes negative, and auto-refunds oversold captured UPI payment', async () => {
    mem.stock = 1;
    const oneUnitInput = {
      ...sampleCheckoutInput,
      items: [{ productId: 'prod_1', quantity: 1 }],
    };

    // Part A: Two simultaneous COD orders competing for stock = 1
    const codResults = await Promise.allSettled([
      ordersService.createOrder({ ...oneUnitInput, paymentMethod: 'cod' }),
      ordersService.createOrder({ ...oneUnitInput, paymentMethod: 'cod' }),
    ]);

    const codFulfilled = codResults.filter((r) => r.status === 'fulfilled');
    const codRejected = codResults.filter((r) => r.status === 'rejected');
    expect(codFulfilled).toHaveLength(1);
    expect(codRejected).toHaveLength(1);
    expect(mem.stock).toBe(0);

    // Part B: Two simultaneous captured UPI checkouts competing for stock = 1
    mem.stock = 1;
    mem.orders = [];
    mem.payments = [];
    mem.intents = [];
    mem.audits = [];

    let orderSeq = 0;
    let refundApiCalled = 0;
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        orderSeq += 1;
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: `order_race_${orderSeq}`,
            amount: 120000,
            currency: 'INR',
            status: 'created',
          }),
          text: async () => '',
        };
      }
      if (url.includes('/refund')) {
        refundApiCalled += 1;
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: `rfnd_oversold_${refundApiCalled}`,
            payment_id: 'pay_oversold',
            amount: 120000,
            currency: 'INR',
            status: 'processed',
          }),
          text: async () => '',
        };
      }
      const id = url.includes('pay_race_1') ? 'pay_race_1' : 'pay_race_2';
      const ordId = id === 'pay_race_1' ? 'order_race_1' : 'order_race_2';
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id,
          order_id: ordId,
          amount: 120000,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', oneUnitInput);
    await service.createRazorpayOrder('usr_2', oneUnitInput);

    const upiResults = await Promise.allSettled([
      service.verifyAndCreateOrder('usr_1', {
        razorpayOrderId: 'order_race_1',
        razorpayPaymentId: 'pay_race_1',
        razorpaySignature: signCheckout('order_race_1', 'pay_race_1'),
      }),
      service.verifyAndCreateOrder('usr_2', {
        razorpayOrderId: 'order_race_2',
        razorpayPaymentId: 'pay_race_2',
        razorpaySignature: signCheckout('order_race_2', 'pay_race_2'),
      }),
    ]);

    expect(upiResults.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(upiResults.filter((r) => r.status === 'rejected')).toHaveLength(1);
    expect(mem.stock).toBe(0);
    expect(mem.orders).toHaveLength(1);
    expect(refundApiCalled).toBe(1);
    expect(mem.audits.some((a) => a.action === 'PAYMENT_OVERSOLD_AUTO_REFUNDED')).toBe(
      true
    );
  });

  it('21. Currency mismatch (non-INR) is rejected, flags intent FAILED, and logs MISMATCH audit', async () => {
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'order_rzp_usd',
            amount: 240000,
            currency: 'INR',
            status: 'created',
          }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_usd',
          order_id: 'order_rzp_usd',
          amount: 240000,
          currency: 'USD',
          status: 'captured',
          method: 'upi',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);

    await expect(
      service.verifyAndCreateOrder('usr_1', {
        razorpayOrderId: 'order_rzp_usd',
        razorpayPaymentId: 'pay_rzp_usd',
        razorpaySignature: signCheckout('order_rzp_usd', 'pay_rzp_usd'),
      })
    ).rejects.toThrow(/currency must be INR/i);

    const intent = mem.intents.find((i) => i.razorpayOrderId === 'order_rzp_usd');
    expect(intent?.paymentStatus).toBe(PaymentStatus.FAILED);
    expect(intent?.failureReason).toMatch(/MISMATCH/i);
    expect(mem.orders).toHaveLength(0);
    expect(mem.audits.some((a) => a.action === 'PAYMENT_MISMATCH_DETECTED')).toBe(true);
  });

  it('22. Concurrent double refund calls are blocked by in-transaction refund lock', async () => {
    let refundFetchCalls = 0;
    let notifyGatewayEntered!: () => void;
    const gatewayEntered = new Promise<void>((resolve) => {
      notifyGatewayEntered = resolve;
    });
    let resolveGateway!: () => void;
    const gatewayGate = new Promise<void>((resolve) => {
      resolveGateway = resolve;
    });

    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'order_rzp_dref',
            amount: 240000,
            currency: 'INR',
            status: 'created',
          }),
          text: async () => '',
        };
      }
      if (url.includes('/refund')) {
        refundFetchCalls += 1;
        notifyGatewayEntered();
        await gatewayGate;
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'rfnd_single_1',
            payment_id: 'pay_rzp_dref',
            amount: 240000,
            currency: 'INR',
            status: 'processed',
          }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_dref',
          order_id: 'order_rzp_dref',
          amount: 240000,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);
    const verified = await service.verifyAndCreateOrder('usr_1', {
      razorpayOrderId: 'order_rzp_dref',
      razorpayPaymentId: 'pay_rzp_dref',
      razorpaySignature: signCheckout('order_rzp_dref', 'pay_rzp_dref'),
    });

    const p1 = service.initiateRefund(verified.order!.id, 'admin_1', {});
    await gatewayEntered;
    const p2 = service.initiateRefund(verified.order!.id, 'admin_2', {});
    resolveGateway();

    const settled = await Promise.allSettled([p1, p2]);
    expect(settled.filter((r) => r.status === 'fulfilled')).toHaveLength(1);
    expect(settled.filter((r) => r.status === 'rejected')).toHaveLength(1);
    expect(refundFetchCalls).toBe(1);
  });

  it('23. Handles Prisma P2028 transaction timeout safely without leaking raw error or losing intent', async () => {
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'order_rzp_p2028',
            amount: 240000,
            currency: 'INR',
            status: 'created',
          }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_p2028',
          order_id: 'order_rzp_p2028',
          amount: 240000,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);

    const { ordersRepository } = await import('@/server/modules/orders/orders.repository');
    const txSpy = vi
      .spyOn(ordersRepository, 'createOrderInTransaction')
      .mockRejectedValueOnce(Object.assign(new Error('Transaction already closed'), { code: 'P2028' }));

    await expect(
      service.verifyAndCreateOrder('usr_1', {
        razorpayOrderId: 'order_rzp_p2028',
        razorpayPaymentId: 'pay_rzp_p2028',
        razorpaySignature: signCheckout('order_rzp_p2028', 'pay_rzp_p2028'),
      })
    ).rejects.toMatchObject({
      statusCode: 503,
      code: 'SERVICE_UNAVAILABLE',
    });

    txSpy.mockRestore();

    const intent = mem.intents.find((i) => i.razorpayOrderId === 'order_rzp_p2028');
    expect(intent?.orderCreated).toBe(false);
    expect(mem.orders).toHaveLength(0);
    expect(mem.stock).toBe(10);
  });

  it('24. Reconciles captured payment safely via dryRun -> live recovery -> idempotent duplicate verification', async () => {
    mockFetchSequence(async (url) => {
      if (url.endsWith('/orders')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            id: 'order_rzp_recov',
            amount: 240000,
            currency: 'INR',
            status: 'created',
          }),
          text: async () => '',
        };
      }
      if (url.endsWith('/orders/order_rzp_recov/payments')) {
        return {
          ok: true,
          status: 200,
          json: async () => ({
            items: [
              {
                id: 'pay_rzp_recov',
                order_id: 'order_rzp_recov',
                amount: 240000,
                currency: 'INR',
                status: 'captured',
                method: 'upi',
              },
            ],
          }),
          text: async () => '',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({
          id: 'pay_rzp_recov',
          order_id: 'order_rzp_recov',
          amount: 240000,
          currency: 'INR',
          status: 'captured',
          method: 'upi',
        }),
        text: async () => '',
      };
    });

    await service.createRazorpayOrder('usr_1', sampleCheckoutInput);

    // Step 1: Dry-run reports WOULD_RECOVER_CAPTURED_ORDER with zero DB mutations
    const drySummary = await service.reconcilePendingIntents(
      { razorpayOrderId: 'order_rzp_recov', dryRun: true },
      'owner_1'
    );
    expect(drySummary.dryRun).toBe(true);
    expect(drySummary.recoveredOrders).toBe(1);
    expect(drySummary.details[0]).toMatchObject({
      razorpayOrderId: 'order_rzp_recov',
      razorpayPaymentId: 'pay_rzp_recov',
      amountPaise: 240000,
      action: 'WOULD_RECOVER_CAPTURED_ORDER',
    });
    expect(mem.orders).toHaveLength(0);
    expect(mem.stock).toBe(10);
    expect(mem.audits.some((a) => a.action === 'PAYMENTS_RECONCILED')).toBe(false);

    // Step 2: Live reconcile creates exactly 1 order and decrements stock once
    const liveSummary = await service.reconcilePendingIntents(
      { razorpayOrderId: 'order_rzp_recov' },
      'owner_1'
    );
    expect(liveSummary.recoveredOrders).toBe(1);
    expect(liveSummary.details[0]?.action).toBe('RECOVERED_CAPTURED_ORDER');
    expect(mem.orders).toHaveLength(1);
    expect(mem.stock).toBe(8);

    // Step 3: Duplicate verify & second reconcile remain strictly idempotent
    const dupVerify = await service.verifyAndCreateOrder('usr_1', {
      razorpayOrderId: 'order_rzp_recov',
      razorpayPaymentId: 'pay_rzp_recov',
      razorpaySignature: signCheckout('order_rzp_recov', 'pay_rzp_recov'),
    });
    const secondReconcile = await service.reconcilePendingIntents(
      { razorpayOrderId: 'order_rzp_recov' },
      'owner_1'
    );
    expect(dupVerify.order?.id).toBe(`#${mem.orders[0].orderNumber}`);
    expect(secondReconcile.recoveredOrders).toBe(0);
    expect(secondReconcile.unchanged).toBe(1);
    expect(secondReconcile.details[0]?.action).toBe('ALREADY_LINKED_ORDER');
    expect(mem.orders).toHaveLength(1);
    expect(mem.stock).toBe(8);
  });
});
