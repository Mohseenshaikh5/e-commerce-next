'use client';

import * as React from 'react';
import { Box, TextField, Button, Typography, Chip, CircularProgress } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  applyCoupon,
  removeCoupon,
  selectAppliedCoupon,
  selectDiscountPercent,
  selectCartSubtotal,
} from '@/features/cart/cartSlice';
import { useValidateCouponMutation } from '@/store/api/couponsApi';
import { showNotification } from '@/features/ui/uiSlice';

export function CouponInput() {
  const dispatch = useAppDispatch();
  const appliedCoupon = useAppSelector(selectAppliedCoupon);
  const discountPercent = useAppSelector(selectDiscountPercent);
  const subtotal = useAppSelector(selectCartSubtotal);

  const [inputCode, setInputCode] = React.useState('');
  const [errorMsg, setErrorMsg] = React.useState('');
  const [validateCoupon, { isLoading }] = useValidateCouponMutation();

  const handleApply = async (e: React.FormEvent) => {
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
  };

  const handleRemove = () => {
    dispatch(removeCoupon());
    dispatch(showNotification({ message: 'Coupon removed', severity: 'info' }));
  };

  if (appliedCoupon) {
    return (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          p: 1.5,
          backgroundColor: 'rgba(76, 102, 87, 0.08)',
          borderRadius: 3,
          border: '1px solid rgba(76, 102, 87, 0.2)',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <CheckCircleOutlineIcon sx={{ color: 'success.main', fontSize: 20 }} />
          <Box>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
              {appliedCoupon} ({discountPercent}% off)
            </Typography>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Discount applied to your order
            </Typography>
          </Box>
        </Box>

        <Button
          size="small"
          onClick={handleRemove}
          sx={{
            color: 'error.main',
            fontSize: '0.75rem',
            p: 0,
            minHeight: 'auto',
            textDecoration: 'underline',
          }}
        >
          Remove
        </Button>
      </Box>
    );
  }

  return (
    <Box component="form" onSubmit={handleApply}>
      <Box sx={{ display: 'flex', gap: 1 }}>
        <TextField
          placeholder="Coupon code"
          value={inputCode}
          onChange={(e) => {
            setInputCode(e.target.value.toUpperCase());
            if (errorMsg) setErrorMsg('');
          }}
          size="small"
          fullWidth
          sx={{
            '& .MuiOutlinedInput-root': {
              borderRadius: '999px',
              backgroundColor: 'background.paper',
            },
          }}
        />
        <Button
          type="submit"
          variant="outlined"
          color="secondary"
          disabled={isLoading || !inputCode.trim()}
          sx={{
            borderRadius: '999px',
            minWidth: 90,
            px: 2.5,
          }}
        >
          {isLoading ? <CircularProgress size={20} /> : 'Apply'}
        </Button>
      </Box>

      {errorMsg && (
        <Typography variant="caption" sx={{ color: 'error.main', mt: 0.5, display: 'block', px: 1 }}>
          {errorMsg}
        </Typography>
      )}
    </Box>
  );
}

