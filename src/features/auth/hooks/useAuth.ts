'use client';

import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useLogoutUserMutation } from '@/store/api/adminApi';
import {
  selectAuthUser,
  selectIsAuthenticated,
  selectAuthChecked,
  selectAdminUser,
  selectIsAdmin,
  selectAdminAuthChecked,
  setUser,
  setAdminUser,
  logout as logoutAction,
  logoutAdmin as logoutAdminAction,
} from '../store/authSlice';
import { User } from '@/types/user';

export function useAuth() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const authChecked = useAppSelector(selectAuthChecked);
  const adminUser = useAppSelector(selectAdminUser);
  const isAdmin = useAppSelector(selectIsAdmin);
  const adminAuthChecked = useAppSelector(selectAdminAuthChecked);
  const [logoutMutation] = useLogoutUserMutation();

  const login = React.useCallback(
    (userData: User) => {
      dispatch(setUser(userData));
    },
    [dispatch]
  );

  const loginAdmin = React.useCallback(
    (userData: User) => {
      dispatch(setAdminUser(userData));
    },
    [dispatch]
  );

  const logout = React.useCallback(
    async (portal: 'customer' | 'admin' = 'customer') => {
      try {
        await logoutMutation(portal).unwrap();
      } catch {
        // Ignore logout network error and clear local state
      }
      if (portal === 'admin') {
        dispatch(logoutAdminAction());
      } else {
        dispatch(logoutAction());
      }
    },
    [logoutMutation, dispatch]
  );

  return {
    user,
    isAuthenticated,
    authChecked,
    adminUser,
    isAdmin,
    adminAuthChecked,
    login,
    loginAdmin,
    logout,
  };
}
