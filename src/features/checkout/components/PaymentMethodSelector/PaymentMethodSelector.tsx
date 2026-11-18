'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Radio,
  RadioGroup,
  Card,
} from '@mui/material';
import { Controller } from 'react-hook-form';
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
              {paymentOptions.map((opt) => {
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
                      <Typography
                        variant="body1"
                        sx={{ fontWeight: 600, fontSize: '0.9375rem' }}
                      >
                        {opt.title}
                      </Typography>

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

