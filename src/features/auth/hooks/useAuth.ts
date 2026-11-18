'use client';

import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectAuthUser,
  selectIsAuthenticated,
  selectIsAdmin,
  setUser,
  logout as logoutAction,
  toggleAdminRole as toggleAdminRoleAction,
} from '../store/authSlice';
import { User } from '@/types/user';

export function useAuth() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isAdmin = useAppSelector(selectIsAdmin);

  const login = React.useCallback(
    (userData: User) => {
      dispatch(setUser(userData));
    },
    [dispatch]
  );

  const logout = React.useCallback(() => {
    dispatch(logoutAction());
  }, [dispatch]);

  const toggleAdmin = React.useCallback(() => {
    dispatch(toggleAdminRoleAction());
  }, [dispatch]);

  return {
    user,
    isAuthenticated,
    isAdmin,
    login,
    logout,
    toggleAdminRole: toggleAdmin,
  };
}

