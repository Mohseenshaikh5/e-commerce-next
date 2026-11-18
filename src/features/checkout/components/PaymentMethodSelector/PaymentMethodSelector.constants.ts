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
    title: 'UPI',
    subtitle: 'Pay with any UPI app',
    detail: 'A payment request is sent to your UPI app after you place the order.',
  },
  {
    value: 'card',
    title: 'Credit or debit card',
    subtitle: 'Visa, Mastercard, RuPay',
  },
  {
    value: 'netbanking',
    title: 'Net banking',
    subtitle: 'All major banks',
  },
  {
    value: 'cod',
    title: 'Cash on delivery',
    subtitle: 'Pay when your order arrives',
  },
];

