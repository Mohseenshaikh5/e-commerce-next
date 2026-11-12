import { describe, it, expect } from 'vitest';
import cartReducer, {
  addToCart,
  removeFromCart,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  clearCart,
  CartState,
} from '@/features/cart/cartSlice';

describe('cartSlice reducer', () => {
  const initialEmptyState: CartState = {
    items: [],
    appliedCoupon: null,
    discountPercent: 0,
  };

  const sampleItem = {
    id: 'prod-1_sh-rosewood',
    productId: 'prod-1',
    name: 'Velvet Matte Lipstick',
    slug: 'velvet-matte-lipstick',
    price: 499,
    quantity: 1,
    illustrationType: 'lipstick' as const,
    tintBg: '#F3E1DC',
  };

  it('handles addToCart for new item', () => {
    const state = cartReducer(initialEmptyState, addToCart(sampleItem));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].name).toBe('Velvet Matte Lipstick');
    expect(state.items[0].quantity).toBe(1);
  });

  it('increments quantity when adding existing item', () => {
    let state = cartReducer(initialEmptyState, addToCart(sampleItem));
    state = cartReducer(state, addToCart(sampleItem));
    expect(state.items).toHaveLength(1);
    expect(state.items[0].quantity).toBe(2);
  });

  it('handles updateQuantity', () => {
    let state = cartReducer(initialEmptyState, addToCart(sampleItem));
    state = cartReducer(
      state,
      updateQuantity({ id: sampleItem.id, quantity: 3 })
    );
    expect(state.items[0].quantity).toBe(3);
  });

  it('removes item when quantity set to 0', () => {
    let state = cartReducer(initialEmptyState, addToCart(sampleItem));
    state = cartReducer(
      state,
      updateQuantity({ id: sampleItem.id, quantity: 0 })
    );
    expect(state.items).toHaveLength(0);
  });

  it('handles removeFromCart', () => {
    let state = cartReducer(initialEmptyState, addToCart(sampleItem));
    state = cartReducer(state, removeFromCart(sampleItem.id));
    expect(state.items).toHaveLength(0);
  });

  it('handles applyCoupon and removeCoupon', () => {
    let state = cartReducer(
      initialEmptyState,
      applyCoupon({ code: 'GLOW20', discountPercent: 20 })
    );
    expect(state.appliedCoupon).toBe('GLOW20');
    expect(state.discountPercent).toBe(20);

    state = cartReducer(state, removeCoupon());
    expect(state.appliedCoupon).toBeNull();
    expect(state.discountPercent).toBe(0);
  });

  it('handles clearCart', () => {
    let state = cartReducer(initialEmptyState, addToCart(sampleItem));
    state = cartReducer(state, clearCart());
    expect(state.items).toHaveLength(0);
    expect(state.appliedCoupon).toBeNull();
  });
});

