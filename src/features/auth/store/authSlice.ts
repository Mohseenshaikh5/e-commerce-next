import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { RootState } from '@/store';
import { User } from '@/types/user';
import { AuthState } from '../types/auth.types';

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  authChecked: false,
  adminUser: null,
  isAdmin: false,
  adminAuthChecked: false,
};

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setUser: (state, action: PayloadAction<User | null>) => {
      const customer =
        action.payload && action.payload.role === 'customer'
          ? action.payload
          : null;
      state.user = customer;
      state.isAuthenticated = !!customer;
      state.authChecked = true;
    },
    setAdminUser: (state, action: PayloadAction<User | null>) => {
      const admin =
        action.payload && action.payload.role === 'admin'
          ? action.payload
          : null;
      state.adminUser = admin;
      state.isAdmin = !!admin;
      state.adminAuthChecked = true;
    },
    setAuthChecked: (state, action: PayloadAction<boolean>) => {
      state.authChecked = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.authChecked = true;
    },
    logoutAdmin: (state) => {
      state.adminUser = null;
      state.isAdmin = false;
      state.adminAuthChecked = true;
    },
  },
});

export const {
  setUser,
  setAdminUser,
  setAuthChecked,
  logout,
  logoutAdmin,
} = authSlice.actions;

export const selectAuthUser = (state: RootState) => state.auth.user;
export const selectIsAuthenticated = (state: RootState) =>
  state.auth.isAuthenticated;
export const selectAuthChecked = (state: RootState) => state.auth.authChecked;
export const selectAdminUser = (state: RootState) => state.auth.adminUser;
export const selectIsAdmin = (state: RootState) => state.auth.isAdmin;
export const selectAdminAuthChecked = (state: RootState) =>
  state.auth.adminAuthChecked;

export default authSlice.reducer;
