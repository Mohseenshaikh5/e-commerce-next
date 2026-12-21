'use client';

import * as React from 'react';
import { useGetCouponsQuery, useCreateCouponMutation } from '@/store/api/couponsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export const useAdminCoupons = () => {
  const dispatch = useAppDispatch();
  const {
    data: coupons = [],
    isLoading: isFetchingCoupons,
    isFetching,
    isError,
    refetch,
  } = useGetCouponsQuery();
  const [createCoupon, { isLoading }] = useCreateCouponMutation();

  const [openModal, setOpenModal] = React.useState(false);
  const [newCode, setNewCode] = React.useState('');
  const [discountPercent, setDiscountPercent] = React.useState('15');
  const [minOrder, setMinOrder] = React.useState('499');
  const [description, setDescription] = React.useState('');

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    try {
      await createCoupon({
        code: newCode.trim().toUpperCase(),
        discountPercent: Number(discountPercent),
        minOrderAmount: Number(minOrder),
        description: description || `${discountPercent}% off on orders above ₹${minOrder}`,
        isActive: true,
      }).unwrap();

      dispatch(
        showNotification({
          message: `Coupon ${newCode.toUpperCase()} created!`,
          severity: 'success',
        })
      );
      setOpenModal(false);
      setNewCode('');
      setDescription('');
    } catch {
      dispatch(
        showNotification({
          message: 'Failed to create coupon. Check if the code already exists.',
          severity: 'error',
        })
      );
    }
  };

  return {
    coupons,
    isLoading,
    isFetchingCoupons,
    isFetching,
    isError,
    refetch,
    openModal,
    setOpenModal,
    newCode,
    setNewCode,
    discountPercent,
    setDiscountPercent,
    minOrder,
    setMinOrder,
    description,
    setDescription,
    handleCreateCoupon,
  };
};

