import { CartItem } from './cart';

export type OrderStatus = 'Pending' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentMethod = 'upi' | 'card' | 'netbanking' | 'cod';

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
  status: OrderStatus;
  couponCode?: string;
  createdAt: string;
  estimatedDelivery: string;
  trackingNumber?: string;
}

