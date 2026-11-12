'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Radio,
  RadioGroup,
  Card,
} from '@mui/material';
import { Control, Controller } from 'react-hook-form';
import { CheckoutFormData } from '@/lib/validators';
import { PaymentMethod } from '@/types/order';

interface PaymentMethodSelectorProps {
  control: Control<CheckoutFormData>;
}

const paymentOptions: Array<{
  value: PaymentMethod;
  title: string;
  subtitle: string;
  detail?: string;
}> = [
  {
    value: 'upi',
    title: 'UPI',
    subtitle: 'Pay with any UPI app',
    detail: 'A payment request is sent to your UPI app after you place the order.',
  },
  {
    value: 'card',
    title: 'Credit or debit card',
    subtitle: 'Visa, Mastercard, RuPay',
  },
  {
    value: 'netbanking',
    title: 'Net banking',
    subtitle: 'All major banks',
  },
  {
    value: 'cod',
    title: 'Cash on delivery',
    subtitle: 'Pay when your order arrives',
  },
];

export function PaymentMethodSelector({ control }: PaymentMethodSelectorProps) {
  return (
    <Card
      sx={{
        borderRadius: 4,
        border: '1px solid',
        borderColor: 'divider',
        p: { xs: 2.5, sm: 3.5 },
        backgroundColor: '#FFFFFF',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 2.5 }}>
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: '50%',
            backgroundColor: 'primary.main',
            color: '#FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 700,
            fontSize: '0.875rem',
          }}
        >
          4
        </Box>
        <Typography
          variant="h5"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontWeight: 600,
            fontSize: '1.375rem',
          }}
        >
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
                  sx={{
                    borderRadius: '16px',
                    border: '1px solid',
                    borderColor: isSelected ? 'text.primary' : 'divider',
                    backgroundColor: isSelected ? '#FFFFFF' : 'background.default',
                    p: 2,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'flex-start',
                    gap: 1.5,
                    transition: 'all 0.15s ease',
                    boxShadow: isSelected
                      ? '0 4px 12px rgba(42, 30, 30, 0.05)'
                      : 'none',
                    '&:hover': {
                      borderColor: 'text.primary',
                    },
                  }}
                >
                  <Radio
                    checked={isSelected}
                    value={opt.value}
                    color="primary"
                    sx={{ p: 0, mt: 0.25 }}
                  />

                  <Box sx={{ flexGrow: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 600, fontSize: '0.9375rem' }}>
                      {opt.title}
                    </Typography>

                    <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
                      {opt.subtitle}
                    </Typography>

                    {isSelected && opt.detail && (
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'text.secondary',
                          display: 'block',
                          mt: 1,
                          p: 1.25,
                          backgroundColor: 'blushSurface',
                          borderRadius: '8px',
                        }}
                      >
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

