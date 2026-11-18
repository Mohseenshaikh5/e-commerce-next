'use client';

import * as React from 'react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  applyCoupon,
  removeCoupon,
  selectAppliedCoupon,
  selectDiscountPercent,
  selectCartSubtotal,
} from '../../store/cartSlice';
import { useValidateCouponMutation } from '../../services/couponsApi';
import { showNotification } from '@/features/ui/uiSlice';

export function useCouponInput() {
  const dispatch = useAppDispatch();
  const appliedCoupon = useAppSelector(selectAppliedCoupon);
  const discountPercent = useAppSelector(selectDiscountPercent);
  const subtotal = useAppSelector(selectCartSubtotal);

  const [inputCode, setInputCode] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');
  const [validateCoupon, { isLoading }] = useValidateCouponMutation();

  const handleInputChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setInputCode(e.target.value.toUpperCase());
      setErrorMsg('');
    },
    []
  );

  const handleApply = React.useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setErrorMsg('');
      const code = inputCode.trim().toUpperCase();

      if (!code) {
        setErrorMsg('Please enter a coupon code');
        return;
      }

      try {
        const res = await validateCoupon({ code, orderAmount: subtotal }).unwrap();
        if (res.valid && res.coupon) {
          dispatch(
            applyCoupon({
              code: res.coupon.code,
              discountPercent: res.coupon.discountPercent,
            })
          );
          dispatch(
            showNotification({
              message: `Coupon ${res.coupon.code} applied! (${res.coupon.discountPercent}% off)`,
              severity: 'success',
            })
          );
          setInputCode('');
        } else {
          setErrorMsg(res.message || 'Invalid coupon code');
        }
      } catch {
        // Fallback demo matching if offline
        if (code === 'GLOW20') {
          dispatch(applyCoupon({ code: 'GLOW20', discountPercent: 20 }));
          dispatch(
            showNotification({
              message: 'Coupon GLOW20 applied! (20% off)',
              severity: 'success',
            })
          );
          setInputCode('');
        } else {
          setErrorMsg('Invalid or expired coupon code');
        }
      }
    },
    [inputCode, subtotal, validateCoupon, dispatch]
  );

  const handleRemove = React.useCallback(() => {
    dispatch(removeCoupon());
    dispatch(showNotification({ message: 'Coupon removed', severity: 'info' }));
  }, [dispatch]);

  return {
    appliedCoupon,
    discountPercent,
    inputCode,
    errorMsg,
    isLoading,
    handleInputChange,
    handleApply,
    handleRemove,
  };
}

