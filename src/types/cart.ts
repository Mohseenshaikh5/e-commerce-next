import { ProductIllustrationType, Shade } from './product';

export interface CartItem {
  id: string; // unique item id: productId or productId_shadeId
  productId: string;
  name: string;
  slug: string;
  price: number;
  originalPrice?: number;
  shade?: Shade;
  quantity: number;
  subtitle?: string;
  illustrationType: ProductIllustrationType;
  image?: string;
  tintBg: string;
}

export interface CartTotals {
  subtotal: number;
  itemCount: number;
  discount: number;
  shipping: number;
  codFee: number;
  total: number;
  appliedCoupon: string | null;
  freeShippingThreshold: number;
  amountNeededForFreeShipping: number;
  hasFreeShipping: boolean;
}

