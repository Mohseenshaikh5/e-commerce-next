'use client';

import { useAuth, useProtectedRoute } from '@/features/auth';

export function useAccount() {
  useProtectedRoute('Please sign in to access your account.');
  const { user, isAuthenticated, authChecked } = useAuth();
  const defaultAddress = user?.savedAddresses?.[0];

  return {
    user,
    isAuthenticated,
    authChecked,
    defaultAddress,
  };
}
