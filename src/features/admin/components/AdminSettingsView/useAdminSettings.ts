'use client';

import * as React from 'react';
import { siteConfig } from '@/config/site';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import {
  useGetStoreSettingsQuery,
  useUpdateStoreSettingsMutation,
} from '@/store/api/adminApi';

export const useAdminSettings = () => {
  const dispatch = useAppDispatch();
  const { data: settings, isLoading, isError, refetch } = useGetStoreSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdateStoreSettingsMutation();

  const [storeName, setStoreName] = React.useState<string>(siteConfig.name);
  const [shippingThreshold, setShippingThreshold] = React.useState(
    siteConfig.commerce.freeShippingThreshold.toString()
  );
  const [standardShipping, setStandardShipping] = React.useState(
    siteConfig.commerce.standardShippingFee.toString()
  );
  const [codAvailable, setCodAvailable] = React.useState(true);

  React.useEffect(() => {
    if (settings) {
      setStoreName(settings.name);
      setShippingThreshold(settings.freeShippingThreshold.toString());
      setStandardShipping(settings.standardShippingFee.toString());
      setCodAvailable(settings.codEnabled);
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings({
        name: storeName,
        freeShippingThreshold: Number(shippingThreshold) || 0,
        standardShippingFee: Number(standardShipping) || 0,
        codEnabled: codAvailable,
      }).unwrap();
      dispatch(
        showNotification({
          message: 'Store configuration saved to database!',
          severity: 'success',
        })
      );
    } catch {
      dispatch(
        showNotification({
          message: 'Failed to save store configuration.',
          severity: 'error',
        })
      );
    }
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
    isLoading,
    isError,
    refetch,
    isSaving,
    handleSave,
  };
};
