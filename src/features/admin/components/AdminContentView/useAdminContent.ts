'use client';

import * as React from 'react';
import { siteConfig } from '@/config/site';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import {
  useGetStoreSettingsQuery,
  useUpdateStoreSettingsMutation,
} from '@/store/api/adminApi';

export const useAdminContent = () => {
  const dispatch = useAppDispatch();
  const { data: settings, isLoading, isError, refetch } = useGetStoreSettingsQuery();
  const [updateSettings, { isLoading: isSaving }] = useUpdateStoreSettingsMutation();

  const [announcement, setAnnouncement] = React.useState(
    `Free shipping above ₹${siteConfig.commerce.freeShippingThreshold} · Cash on delivery available · Easy returns`
  );
  const [heroHeading, setHeroHeading] = React.useState(
    'Skin that glows.\nColour that stays.'
  );
  const [welcomeDiscount, setWelcomeDiscount] = React.useState(
    siteConfig.welcomeOffer.discountPercent.toString()
  );

  React.useEffect(() => {
    if (settings) {
      if (settings.announcementBarText) setAnnouncement(settings.announcementBarText);
      if (settings.heroHeading) setHeroHeading(settings.heroHeading);
      setWelcomeDiscount(settings.welcomeOfferPercent.toString());
    }
  }, [settings]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await updateSettings({
        announcementBarText: announcement,
        heroHeading,
        welcomeOfferPercent: Number(welcomeDiscount) || 0,
      }).unwrap();
      dispatch(
        showNotification({
          message: 'Store banners and promotional copy saved to database!',
          severity: 'success',
        })
      );
    } catch {
      dispatch(
        showNotification({
          message: 'Failed to save store content.',
          severity: 'error',
        })
      );
    }
  };

  return {
    announcement,
    setAnnouncement,
    heroHeading,
    setHeroHeading,
    welcomeDiscount,
    setWelcomeDiscount,
    isLoading,
    isError,
    refetch,
    isSaving,
    handleSave,
  };
};
