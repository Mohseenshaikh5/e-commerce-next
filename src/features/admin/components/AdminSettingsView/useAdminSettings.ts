'use client';

import * as React from 'react';
import { siteConfig } from '@/config/site';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export const useAdminSettings = () => {
  const dispatch = useAppDispatch();
  const [storeName, setStoreName] = React.useState<string>(siteConfig.name);
  const [shippingThreshold, setShippingThreshold] = React.useState(
    siteConfig.commerce.freeShippingThreshold.toString()
  );
  const [standardShipping, setStandardShipping] = React.useState(
    siteConfig.commerce.standardShippingFee.toString()
  );
  const [codAvailable, setCodAvailable] = React.useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(
      showNotification({
        message: 'Store configuration saved!',
        severity: 'success',
      })
    );
  };

  return {
    storeName,
    setStoreName,
    shippingThreshold,
    setShippingThreshold,
    standardShipping,
    setStandardShipping,
    codAvailable,
    setCodAvailable,
    handleSave,
  };
};
