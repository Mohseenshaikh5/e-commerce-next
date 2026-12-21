'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Radio,
  RadioGroup,
  Card,
  Chip,
} from '@mui/material';
import { Controller } from 'react-hook-form';
import { useGetStoreSettingsQuery } from '@/store/api/adminApi';
import { PaymentMethodSelectorProps } from './PaymentMethodSelector.types';
import { paymentOptions } from './PaymentMethodSelector.constants';
import {
  stepCardSx,
  stepHeaderSx,
  stepNumberSx,
  stepTitleSx,
  getPaymentOptionSx,
  optionDetailSx,
} from './PaymentMethodSelector.styles';

export const PaymentMethodSelector = React.memo(
  function PaymentMethodSelector({ control }: PaymentMethodSelectorProps) {
    const { data: settings } = useGetStoreSettingsQuery();
    const codEnabled = settings?.codEnabled ?? true;
    const visibleOptions = React.useMemo(
      () =>
        codEnabled
          ? paymentOptions
          : paymentOptions.filter((opt) => opt.value !== 'cod'),
      [codEnabled]
    );

    return (
      <Card sx={stepCardSx}>
        <Box sx={stepHeaderSx}>
          <Box sx={stepNumberSx}>4</Box>
          <Typography variant="h5" sx={stepTitleSx}>
            Payment
          </Typography>
        </Box>

        <Controller
          name="paymentMethod"
          control={control}
          render={({ field }) => (
            <RadioGroup
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
              sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}
            >
              {visibleOptions.map((opt) => {
                const isSelected = field.value === opt.value;

                return (
                  <Box
                    key={opt.value}
                    onClick={() => field.onChange(opt.value)}
                    sx={getPaymentOptionSx(isSelected)}
                  >
                    <Radio
                      checked={isSelected}
                      value={opt.value}
                      color="primary"
                      sx={{ p: 0, mt: 0.25 }}
                    />

                    <Box sx={{ flexGrow: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                        <Typography
                          variant="body1"
                          sx={{ fontWeight: 600, fontSize: '0.9375rem' }}
                        >
                          {opt.title}
                        </Typography>
                        {opt.value === 'upi' && (
                          <Chip
                            label="UPI + QR Only"
                            size="small"
                            color="primary"
                            variant="outlined"
                            sx={{ height: 22, fontSize: '0.7rem', fontWeight: 600 }}
                          />
                        )}
                      </Box>

                      <Typography
                        variant="caption"
                        sx={{ color: 'text.secondary', display: 'block' }}
                      >
                        {opt.subtitle}
                      </Typography>

                      {isSelected && opt.detail && (
                        <Typography variant="caption" sx={optionDetailSx}>
                          {opt.detail}
                        </Typography>
                      )}
                    </Box>
                  </Box>
                );
              })}
            </RadioGroup>
          )}
        />
      </Card>
    );
  }
);

