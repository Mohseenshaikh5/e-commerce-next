import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PaymentMethod, PaymentStatus, RefundStatus, OrderStatus, UserRole } from '@prisma/client';

vi.mock('server-only', () => ({}));

const mocks = vi.hoisted(() => ({
  transactionFn: vi.fn(),
  productFindMany: vi.fn(),
  productFindFirst: vi.fn(),
  inventoryUpdateMany: vi.fn(),
  orderCreate: vi.fn(),
  orderFindUniqueOrThrow: vi.fn(),
  checkoutIntentUpdateMany: vi.fn(),
  checkoutIntentUpdate: vi.fn(),
  paymentFindUnique: vi.fn(),
  paymentTransactionCreate: vi.fn(),
  storeSettingsFindFirst: vi.fn(),
  userFindUnique: vi.fn(),
  addressFindFirst: vi.fn(),
  cookieStore: new Map<string, string>(),
}));

vi.mock('next/headers', () => ({
  cookies: () => ({
    get: (name: string) => {
      const value = mocks.cookieStore.get(name);
      return value ? { name, value } : undefined;
    },
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

vi.mock('@/server/config/env', () => ({
  serverEnv: {
    NODE_ENV: 'test',
    AUTH_SECRET: 'test-auth-secret-at-least-32-chars-long',
    COD_MAX_ORDER_RUPEES: 10000,
    COD_ALLOWED_PINCODES: '',
  },
}));

vi.mock('@/server/db/prisma', () => ({
  prisma: {
    $transaction: mocks.transactionFn,
  },
}));

import { ORDER_TX_OPTIONS, OrdersRepository } from '@/server/modules/orders/orders.repository';
import {
  ADMIN_SESSION_COOKIE_NAME,
  CUSTOMER_SESSION_COOKIE_NAME,
  requireOwnerSession,
  signSessionToken,
} from '@/server/modules/auth/session';

describe('OrdersRepository Transaction Performance & Owner Reconcile Auth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.cookieStore.clear();

    const txClient = {
      checkoutIntent: {
        updateMany: mocks.checkoutIntentUpdateMany,
        update: mocks.checkoutIntentUpdate,
      },
      payment: {
        findUnique: mocks.paymentFindUnique,
      },
      storeSettings: {
        findFirst: mocks.storeSettingsFindFirst,
      },
      user: {
        findUnique: mocks.userFindUnique,
      },
      address: {
        findFirst: mocks.addressFindFirst,
      },
      product: {
        findMany: mocks.productFindMany,
        findFirst: mocks.productFindFirst,
      },
      inventory: {
        updateMany: mocks.inventoryUpdateMany,
      },
      order: {
        create: mocks.orderCreate,
        findUniqueOrThrow: mocks.orderFindUniqueOrThrow,
      },
      paymentTransaction: {
        create: mocks.paymentTransactionCreate,
      },
    };

    mocks.transactionFn.mockImplementation(async (cb: (tx: typeof txClient) => Promise<unknown>) =>
      cb(txClient)
    );
    mocks.checkoutIntentUpdateMany.mockResolvedValue({ count: 1 });
    mocks.paymentFindUnique.mockResolvedValue(null);
    mocks.storeSettingsFindFirst.mockResolvedValue({
      freeShippingThresholdPaise: 99900,
      standardShippingFeePaise: 9900,
      codEnabled: true,
    });
    mocks.userFindUnique.mockResolvedValue({
      id: 'usr_1',
      email: 'aisha@example.com',
      role: UserRole.CUSTOMER,
    });
    mocks.addressFindFirst.mockResolvedValue({ id: 'addr_1' });
  });

  it('batches multi-item product lookups, passes ORDER_TX_OPTIONS, and omits redundant findUniqueOrThrow', async () => {
    mocks.productFindMany.mockResolvedValue([
      {
        id: 'prod_1',
        slug: 'velvet-matte-lipstick',
        name: 'Velvet Matte Lipstick',
        images: [{ url: '/imgs/01.png' }],
        variants: [
          {
            id: 'var_1',
            title: 'Rosewood',
            sku: 'GL-01',
            pricePaise: 49900,
            isDefault: true,
            options: null,
            inventory: { id: 'inv_1', quantity: 5 },
          },
        ],
      },
      {
        id: 'prod_2',
        slug: 'vitamin-c-serum',
        name: 'Vitamin C Serum',
        images: [{ url: '/imgs/02.png' }],
        variants: [
          {
            id: 'var_2',
            title: 'Standard',
            sku: 'GL-02',
            pricePaise: 69900,
            isDefault: true,
            options: null,
            inventory: { id: 'inv_2', quantity: 10 },
          },
        ],
      },
    ]);
    mocks.inventoryUpdateMany.mockResolvedValue({ count: 1 });
    mocks.orderCreate.mockResolvedValue({
      id: 'ord_1',
      orderNumber: 'GL-12345',
      userId: 'usr_1',
      status: OrderStatus.CONFIRMED,
      subtotalPaise: 119800,
      discountPaise: 0,
      shippingFeePaise: 0,
      codFeePaise: 0,
      totalAmountPaise: 119800,
      paymentMethod: PaymentMethod.UPI,
      couponCode: null,
      customerName: 'Aisha Kapoor',
      customerEmail: 'aisha@example.com',
      customerPhone: '9876543210',
      shippingAddress: {},
      estimatedDelivery: new Date(),
      trackingNumber: null,
      createdAt: new Date(),
      items: [],
      statusHistory: [],
      payments: [
        {
          id: 'pay_1',
          status: PaymentStatus.CAPTURED,
          refundStatus: RefundStatus.NONE,
          amountPaise: 119800,
          refundedAmountPaise: 0,
          razorpayOrderId: 'order_rzp_1',
          razorpayPaymentId: 'pay_rzp_1',
          gatewayReference: 'pay_rzp_1',
          capturedAt: new Date(),
          createdAt: new Date(),
        },
      ],
      refunds: [],
      paymentTransactions: [],
      checkoutIntent: null,
    });
    mocks.checkoutIntentUpdate.mockResolvedValue({
      id: 'intent_1',
      razorpayOrderId: 'order_rzp_1',
      paymentStatus: PaymentStatus.CAPTURED,
      expiresAt: new Date(),
    });
    mocks.paymentTransactionCreate.mockResolvedValue({
      id: 'ptx_1',
      eventType: 'PAYMENT_CAPTURED_VERIFY',
      eventId: null,
      status: PaymentStatus.CAPTURED,
      amountPaise: 119800,
      gatewayReference: 'pay_rzp_1',
      createdAt: new Date(),
    });

    const repo = new OrdersRepository();
    const result = await repo.createOrderInTransaction({
      userId: 'usr_1',
      checkoutIntentId: 'intent_1',
      customer: {
        fullName: 'Aisha Kapoor',
        email: 'aisha@example.com',
        phone: '9876543210',
      },
      shippingAddress: {
        fullName: 'Aisha Kapoor',
        pincode: '400001',
        addressLine1: '101 Marine Drive',
        city: 'Mumbai',
        state: 'Maharashtra',
      },
      items: [
        { productId: 'prod_1', slug: 'velvet-matte-lipstick', quantity: 1 },
        { productId: 'prod_2', slug: 'vitamin-c-serum', quantity: 1 },
      ],
      paymentMethod: PaymentMethod.UPI,
      paymentVerification: {
        gatewayReference: 'pay_rzp_1',
        razorpayOrderId: 'order_rzp_1',
        razorpayPaymentId: 'pay_rzp_1',
        razorpaySignature: 'sig_123',
        source: 'VERIFY',
        gatewayResponse: { status: 'captured' },
        paymentStatus: PaymentStatus.CAPTURED,
      },
    });

    expect(mocks.transactionFn).toHaveBeenCalledWith(expect.any(Function), ORDER_TX_OPTIONS);
    expect(ORDER_TX_OPTIONS).toEqual({ maxWait: 10_000, timeout: 25_000 });
    expect(mocks.productFindMany).toHaveBeenCalledTimes(1);
    expect(mocks.productFindFirst).not.toHaveBeenCalled();
    expect(mocks.inventoryUpdateMany).toHaveBeenCalledTimes(2);
    expect(mocks.orderFindUniqueOrThrow).not.toHaveBeenCalled();
    expect(result.checkoutIntent?.razorpayOrderId).toBe('order_rzp_1');
    expect(result.paymentTransactions).toHaveLength(1);
  });

  it('rejects insufficient inventory atomically inside transaction when conditional updateMany returns count 0', async () => {
    mocks.productFindMany.mockResolvedValue([
      {
        id: 'prod_1',
        slug: 'velvet-matte-lipstick',
        name: 'Velvet Matte Lipstick',
        images: [],
        variants: [
          {
            id: 'var_1',
            title: 'Rosewood',
            sku: 'GL-01',
            pricePaise: 49900,
            isDefault: true,
            options: null,
            inventory: { id: 'inv_1', quantity: 1 },
          },
        ],
      },
    ]);
    mocks.inventoryUpdateMany.mockResolvedValue({ count: 0 });

    const repo = new OrdersRepository();
    await expect(
      repo.createOrderInTransaction({
        userId: 'usr_1',
        customer: {
          fullName: 'Aisha Kapoor',
          email: 'aisha@example.com',
          phone: '9876543210',
        },
        shippingAddress: {
          fullName: 'Aisha Kapoor',
          pincode: '400001',
          addressLine1: '101 Marine Drive',
          city: 'Mumbai',
          state: 'Maharashtra',
        },
        items: [{ productId: 'prod_1', quantity: 2 }],
        paymentMethod: PaymentMethod.COD,
      })
    ).rejects.toThrow('INSUFFICIENT_STOCK:Velvet Matte Lipstick');
    expect(mocks.orderCreate).not.toHaveBeenCalled();
  });

  it('requireOwnerSession restricts reconciliation access strictly to OWNER role', () => {
    expect(() => requireOwnerSession()).toThrow(/Admin authentication required/i);

    const customerToken = signSessionToken({
      userId: 'cust_1',
      email: 'cust@example.com',
      role: UserRole.CUSTOMER,
    });
    mocks.cookieStore.set(CUSTOMER_SESSION_COOKIE_NAME, customerToken);
    expect(() => requireOwnerSession()).toThrow(/Admin privileges are required/i);

    const staffToken = signSessionToken({
      userId: 'staff_1',
      email: 'staff@example.com',
      role: UserRole.STAFF,
    });
    mocks.cookieStore.set(ADMIN_SESSION_COOKIE_NAME, staffToken);
    expect(() => requireOwnerSession()).toThrow(/Owner privileges are required/i);

    const ownerToken = signSessionToken({
      userId: 'owner_1',
      email: 'owner@glowandco.com',
      role: UserRole.OWNER,
    });
    mocks.cookieStore.set(ADMIN_SESSION_COOKIE_NAME, ownerToken);
    const session = requireOwnerSession();
    expect(session.role).toBe(UserRole.OWNER);
    expect(session.userId).toBe('owner_1');
  });
});
