import { baseApi } from './baseApi';
import { Order, OrderStatus } from '@/types/order';

export interface RazorpayCreateOrderPayload {
  customer: {
    fullName: string;
    email: string;
    phone: string;
    whatsappUpdates?: boolean;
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
  items: Order['items'];
  couponCode?: string;
}

export interface RazorpayCreateOrderResponse {
  keyId: string;
  intentId: string;
  razorpayOrderId: string;
  amountPaise: number;
  amountRupees: number;
  currency: 'INR';
  expiresAt: string;
}

export interface RazorpayVerifyPaymentPayload {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
  orderInput?: RazorpayCreateOrderPayload;
}

export interface RazorpayVerifyPaymentResponse {
  order: Order | null;
  pendingCapture: boolean;
  paymentStatus: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  message?: string;
}

export interface InitiateRefundPayload {
  orderId: string;
  amountRupees?: number;
  reason?: string;
}

export interface ReconcilePaymentsPayload {
  razorpayOrderId?: string;
  limit?: number;
}

export interface ReconciliationSummaryResponse {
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
    error?: string;
  }>;
}

export type GetOrdersParams =
  | string
  | { email?: string; scope?: 'admin' | 'customer' }
  | void;

export const ordersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOrders: builder.query<Order[], GetOrdersParams>({
      query: (params) => {
        if (typeof params === 'string') {
          return `/orders?email=${encodeURIComponent(params)}`;
        }
        if (params && typeof params === 'object') {
          const qs = new URLSearchParams();
          if (params.scope) qs.set('scope', params.scope);
          if (params.email) qs.set('email', params.email);
          const str = qs.toString();
          return str ? `/orders?${str}` : '/orders';
        }
        return '/orders';
      },
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Order' as const, id })),
              { type: 'Order', id: 'LIST' },
            ]
          : [{ type: 'Order', id: 'LIST' }],
    }),

    getOrderById: builder.query<Order, string>({
      query: (id) => `/orders/${encodeURIComponent(id)}`,
      providesTags: (result, error, id) => [{ type: 'Order', id }],
    }),

    createOrder: builder.mutation<Order, Partial<Order>>({
      query: (orderData) => ({
        url: '/orders',
        method: 'POST',
        body: orderData,
      }),
      invalidatesTags: [{ type: 'Order', id: 'LIST' }, 'Analytics'],
    }),

    createRazorpayOrder: builder.mutation<
      RazorpayCreateOrderResponse,
      RazorpayCreateOrderPayload
    >({
      query: (body) => ({
        url: '/payments/razorpay/create-order',
        method: 'POST',
        body,
      }),
    }),

    verifyRazorpayPayment: builder.mutation<
      RazorpayVerifyPaymentResponse,
      RazorpayVerifyPaymentPayload
    >({
      query: (body) => ({
        url: '/payments/razorpay/verify',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Order', id: 'LIST' }, 'Analytics'],
    }),

    initiateOrderRefund: builder.mutation<Order, InitiateRefundPayload>({
      query: ({ orderId, ...body }) => ({
        url: `/orders/${encodeURIComponent(orderId)}/refund`,
        method: 'POST',
        body,
      }),
      invalidatesTags: (result, error, { orderId }) => [
        { type: 'Order', id: orderId },
        { type: 'Order', id: 'LIST' },
        'Analytics',
      ],
    }),

    reconcilePayments: builder.mutation<
      ReconciliationSummaryResponse,
      ReconcilePaymentsPayload | void
    >({
      query: (body) => ({
        url: '/payments/reconcile',
        method: 'POST',
        body: body || {},
      }),
      invalidatesTags: [{ type: 'Order', id: 'LIST' }, 'Analytics'],
    }),

    updateOrderStatus: builder.mutation<
      Order,
      { id: string; status: OrderStatus }
    >({
      query: ({ id, status }) => ({
        url: `/orders/${encodeURIComponent(id)}`,
        method: 'PATCH',
        body: { status },
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Order', id },
        { type: 'Order', id: 'LIST' },
      ],
    }),
  }),
});

export const {
  useGetOrdersQuery,
  useGetOrderByIdQuery,
  useCreateOrderMutation,
  useCreateRazorpayOrderMutation,
  useVerifyRazorpayPaymentMutation,
  useUpdateOrderStatusMutation,
  useInitiateOrderRefundMutation,
  useReconcilePaymentsMutation,
} = ordersApi;

