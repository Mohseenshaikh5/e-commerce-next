'use client';

import * as React from 'react';
import { siteConfig } from '@/config/site';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export const useAdminContent = () => {
  const dispatch = useAppDispatch();
  const [announcement, setAnnouncement] = React.useState(
    `Free shipping above ₹${siteConfig.commerce.freeShippingThreshold} · Cash on delivery available · Easy returns`
  );
  const [heroHeading, setHeroHeading] = React.useState('Skin that glows.\nColour that stays.');
  const [welcomeDiscount, setWelcomeDiscount] = React.useState(
    siteConfig.welcomeOffer.discountPercent.toString()
  );

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(
      showNotification({
        message: 'Store banners and promotional copy updated successfully!',
        severity: 'success',
      })
    );
  };

  return {
    announcement,
    setAnnouncement,
    heroHeading,
    setHeroHeading,
    welcomeDiscount,
    setWelcomeDiscount,
    handleSave,
  };
};
