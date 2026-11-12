import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { CartItem } from '@/types/cart';
import { RootState } from '@/store';

export interface CartState {
  items: CartItem[];
  appliedCoupon: string | null;
  discountPercent: number;
}

const initialState: CartState = {
  items: [
    {
      id: 'prod-1_sh-rosewood',
      productId: 'prod-1',
      name: 'Velvet Matte Lipstick',
      slug: 'velvet-matte-lipstick',
      price: 499,
      originalPrice: 699,
      shade: { id: 'sh-rosewood', name: 'Rosewood', hex: '#84303F' },
      quantity: 1,
      illustrationType: 'lipstick',
      tintBg: '#F3E1DC',
    },
    {
      id: 'prod-2',
      productId: 'prod-2',
      name: 'Vitamin C Brightening Serum',
      slug: 'vitamin-c-brightening-serum',
      price: 699,
      originalPrice: 899,
      quantity: 1,
      subtitle: '30 ml',
      illustrationType: 'serum',
      tintBg: '#EFE3D2',
    },
  ],
  appliedCoupon: null,
  discountPercent: 0,
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existing = state.items.find((item) => item.id === action.payload.id);
      if (existing) {
        existing.quantity += action.payload.quantity || 1;
      } else {
        state.items.push(action.payload);
      }
    },
    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
    },
    updateQuantity: (
      state,
      action: PayloadAction<{ id: string; quantity: number }>
    ) => {
      const { id, quantity } = action.payload;
      if (quantity <= 0) {
        state.items = state.items.filter((item) => item.id !== id);
      } else {
        const item = state.items.find((i) => i.id === id);
        if (item) {
          item.quantity = quantity;
        }
      }
    },
    applyCoupon: (
      state,
      action: PayloadAction<{ code: string; discountPercent: number }>
    ) => {
      state.appliedCoupon = action.payload.code;
      state.discountPercent = action.payload.discountPercent;
    },
    removeCoupon: (state) => {
      state.appliedCoupon = null;
      state.discountPercent = 0;
    },
    clearCart: (state) => {
      state.items = [];
      state.appliedCoupon = null;
      state.discountPercent = 0;
    },
  },
});

export const {
  addToCart,
  removeFromCart,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  clearCart,
} = cartSlice.actions;

export const selectCartItems = (state: RootState) => state.cart.items;
export const selectCartItemCount = (state: RootState) =>
  state.cart.items.reduce((acc, item) => acc + item.quantity, 0);
export const selectCartSubtotal = (state: RootState) =>
  state.cart.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
export const selectAppliedCoupon = (state: RootState) => state.cart.appliedCoupon;
export const selectDiscountPercent = (state: RootState) =>
  state.cart.discountPercent;

export default cartSlice.reducer;

