import { PaymentMethod } from '@/types/order';

export interface PaymentOption {
  value: PaymentMethod;
  title: string;
  subtitle: string;
  detail?: string;
}

export const paymentOptions: PaymentOption[] = [
  {
    value: 'upi',
    title: 'UPI / QR Scan (Razorpay)',
    subtitle: 'Google Pay, PhonePe, Paytm, BHIM or Scan & Pay QR',
    detail:
      'Instant secure Razorpay checkout supporting UPI ID, UPI Apps & live QR scan. On desktop browsers, choose Scan QR or enter your UPI ID / VPA if UPI apps (such as PhonePe or Google Pay) are not installed on this device.',
  },
  {
    value: 'cod',
    title: 'Cash on delivery',
    subtitle: 'Pay with cash or UPI when your order arrives',
    detail: 'Available on eligible delivery PIN codes across India.',
  },
];

