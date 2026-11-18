'use client';

import * as React from 'react';
import { useAuth } from '@/features/auth';

export function useAccount() {
  const { user, isAdmin, toggleAdminRole } = useAuth();
  const defaultAddress = user?.savedAddresses?.[0];

  return {
    user,
    isAdmin,
    defaultAddress,
    toggleAdminRole,
  };
}

