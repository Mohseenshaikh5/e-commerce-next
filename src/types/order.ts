import { CartItem } from './cart';

export type OrderStatus = 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

export type PaymentStatusType =
  | 'CREATED'
  | 'PENDING'
  | 'AUTHORIZED'
  | 'CAPTURED'
  | 'FAILED'
  | 'REFUNDED';

export type RefundStatusType =
  | 'NONE'
  | 'INITIATED'
  | 'PROCESSED'
  | 'FAILED'
  | 'PARTIAL';

export interface OrderRefundRecord {
  id: string;
  razorpayRefundId: string;
  amount: number;
  status: RefundStatusType;
  reason?: string;
  initiatedBy?: string;
  createdAt: string;
}

export interface OrderPaymentTransaction {
  id: string;
  eventType: string;
  eventId?: string;
  status: string;
  amount?: number;
  gatewayReference?: string;
  createdAt: string;
}

export interface OrderPaymentInfo {
  method: PaymentMethod;
  methodDisplay: string;
  status: PaymentStatusType;
  refundStatus: RefundStatusType;
  amount: number;
  refundedAmount: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  capturedAt?: string;
  createdAt: string;
  refunds: OrderRefundRecord[];
  transactions: OrderPaymentTransaction[];
}

export interface CustomerInfo {
  fullName: string;
  email: string;
  phone: string;
  whatsappUpdates?: boolean;
}

export interface ShippingAddress {
  fullName: string;
  pincode: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  saveAddress?: boolean;
}

export interface Order {
  id: string; // e.g. '#GL-1042'
  customer: CustomerInfo;
  shippingAddress: ShippingAddress;
  items: CartItem[];
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingFee: number;
  codFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentMethodDisplay: string;
  paymentStatus?: PaymentStatusType;
  paymentInfo?: OrderPaymentInfo;
  status: OrderStatus;
  couponCode?: string;
  createdAt: string;
  estimatedDelivery: string;
  trackingNumber?: string;
}
