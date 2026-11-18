import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
  persistStore,
  persistReducer,
  FLUSH,
  REHYDRATE,
  PAUSE,
  PERSIST,
  PURGE,
  REGISTER,
} from 'redux-persist';
import storage from './storage';
import cartReducer from '@/features/cart/store/cartSlice';
import wishlistReducer from '@/features/wishlist/store/wishlistSlice';
import uiReducer from '@/features/ui/uiSlice';
import filtersReducer from '@/features/shop/store/filtersSlice';
import authReducer from '@/features/auth/store/authSlice';
import { baseApi } from './api/baseApi';

const cartPersistConfig = {
  key: 'glow-cart',
  storage,
  whitelist: ['items', 'appliedCoupon', 'discountPercent'],
};

const wishlistPersistConfig = {
  key: 'glow-wishlist',
  storage,
  whitelist: ['items'],
};

const rootReducer = combineReducers({
  cart: persistReducer(cartPersistConfig, cartReducer),
  wishlist: persistReducer(wishlistPersistConfig, wishlistReducer),
  ui: uiReducer,
  filters: filtersReducer,
  auth: authReducer,
  [baseApi.reducerPath]: baseApi.reducer,
});

export const makeStore = () => {
  return configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({
        serializableCheck: {
          ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
        },
      }).concat(baseApi.middleware),
  });
};

export const store = makeStore();
export const persistor = persistStore(store);

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<typeof rootReducer>;
export type AppDispatch = AppStore['dispatch'];

