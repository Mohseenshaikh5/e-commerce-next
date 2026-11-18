'use client';

import * as React from 'react';
import { Box, TextField, Button, Typography, CircularProgress } from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import { CouponInputProps } from './CouponInput.types';
import { useCouponInput } from './useCouponInput';
import {
  appliedBoxSx,
  appliedInfoSx,
  removeBtnSx,
  inputGroupSx,
  textFieldSx,
  applyBtnSx,
  errorMsgSx,
} from './CouponInput.styles';

export const CouponInput = React.memo(function CouponInput({
  sx,
}: CouponInputProps) {
  const {
    appliedCoupon,
    discountPercent,
    inputCode,
    errorMsg,
    isLoading,
    handleInputChange,
    handleApply,
    handleRemove,
  } = useCouponInput();

  if (appliedCoupon) {
    return (
      <Box sx={[appliedBoxSx, ...(Array.isArray(sx) ? sx : [sx])]}>
        <Box sx={appliedInfoSx}>
          <CheckCircleOutlineIcon sx={{ color: 'success.main', fontSize: 20 }} />
          <Box>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: 'success.main' }}
            >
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
          sx={removeBtnSx}
        >
          Remove
        </Button>
      </Box>
    );
  }

  return (
    <Box
      component="form"
      onSubmit={handleApply}
      sx={Array.isArray(sx) ? sx : [sx]}
    >
      <Box sx={inputGroupSx}>
        <TextField
          placeholder="Coupon code"
          value={inputCode}
          onChange={handleInputChange}
          size="small"
          fullWidth
          sx={textFieldSx}
        />
        <Button
          type="submit"
          variant="outlined"
          color="secondary"
          disabled={isLoading || !inputCode.trim()}
          sx={applyBtnSx}
        >
          {isLoading ? <CircularProgress size={20} /> : 'Apply'}
        </Button>
      </Box>

      {errorMsg && (
        <Typography variant="caption" sx={errorMsgSx}>
          {errorMsg}
        </Typography>
      )}
    </Box>
  );
});

