'use client';

import * as React from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import {
  selectAuthChecked,
  selectIsAuthenticated,
} from '../store/authSlice';

export function useRequireAuth() {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const authChecked = useAppSelector(selectAuthChecked);

  const redirectToLogin = React.useCallback(
    (message?: string) => {
      dispatch(
        showNotification({
          message: message || 'Please sign in to continue.',
          severity: 'warning',
        })
      );
      const nextTarget = pathname || '/';
      router.push(`/login?redirect=${encodeURIComponent(nextTarget)}`);
    },
    [dispatch, pathname, router]
  );

  const requireAuth = React.useCallback(
    (message?: string): boolean => {
      if (!isAuthenticated) {
        redirectToLogin(message);
        return false;
      }
      return true;
    },
    [isAuthenticated, redirectToLogin]
  );

  return {
    isAuthenticated,
    authChecked,
    requireAuth,
    redirectToLogin,
  };
}

export function useProtectedRoute(redirectMessage?: string) {
  const router = useRouter();
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const authChecked = useAppSelector(selectAuthChecked);

  React.useEffect(() => {
    if (authChecked && !isAuthenticated) {
      if (redirectMessage) {
        dispatch(
          showNotification({
            message: redirectMessage,
            severity: 'warning',
          })
        );
      }
      const nextTarget = pathname || '/';
      router.replace(`/login?redirect=${encodeURIComponent(nextTarget)}`);
    }
  }, [authChecked, isAuthenticated, pathname, router, dispatch, redirectMessage]);

  return {
    isAuthenticated,
    authChecked,
  };
}
