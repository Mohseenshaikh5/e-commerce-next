export type { CartItem, CartTotals } from '@/types/cart';

export interface CartState {
  items: import('@/types/cart').CartItem[];
  appliedCoupon: string | null;
  discountPercent: number;
}

