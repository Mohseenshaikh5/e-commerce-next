// Components
export * from './components/CartDrawer';
export * from './components/CartItemRow';
export * from './components/CouponInput';
export * from './components/OrderSummary';
export * from './components/FreeShippingBar';

// Hooks
export * from './hooks/useCart';
export * from './hooks/useCartTotals';

// Store
export { default } from './store/cartSlice';
export {
  default as cartReducer,
  cartSlice,
  addToCart,
  removeFromCart,
  updateQuantity,
  applyCoupon,
  removeCoupon,
  clearCart,
  selectCartItems,
  selectCartItemCount,
  selectCartSubtotal,
  selectAppliedCoupon,
  selectDiscountPercent,
} from './store/cartSlice';

// Services
export * from './services/couponsApi';

// Types
export * from './types/cart.types';

