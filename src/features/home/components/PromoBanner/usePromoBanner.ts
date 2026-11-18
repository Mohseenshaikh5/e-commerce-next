'use client';

import * as React from 'react';
import { siteConfig } from '@/config/site';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export function usePromoBanner() {
  const dispatch = useAppDispatch();
  const [copied, setCopied] = React.useState(false);

  const handleCopyCode = () => {
    navigator.clipboard.writeText(siteConfig.welcomeOffer.code);
    setCopied(true);
    dispatch(
      showNotification({
        message: `Code ${siteConfig.welcomeOffer.code} copied to clipboard!`,
        severity: 'success',
      })
    );
    setTimeout(() => setCopied(false), 2000);
  };

  return {
    copied,
    handleCopyCode,
  };
}

