'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Grid,
  TextField,
  FormControlLabel,
  Checkbox,
  Card,
} from '@mui/material';
import { Control, Controller, FieldErrors } from 'react-hook-form';
import { CheckoutFormData } from '@/lib/validators';

interface ContactFormProps {
  control: Control<CheckoutFormData>;
  errors: FieldErrors<CheckoutFormData>;
}

export function ContactForm({ control, errors }: ContactFormProps) {
  return (
    <Card
      sx={{
        borderRadius: 4,
        border: '1px solid',
        borderColor: 'divider',
        p: { xs: 2.5, sm: 3.5 },
        mb: 3,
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
          2
        </Box>
        <Typography
          variant="h5"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontWeight: 600,
            fontSize: '1.375rem',
          }}
        >
          Contact
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        <Grid item xs={12} sm={6}>
          <Controller
            name="contact.email"
            control={control}
            render={({ field }) => (
              <Box>
                <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500 }}>
                  Email
                </Typography>
                <TextField
                  {...field}
                  placeholder="you@example.com"
                  type="email"
                  fullWidth
                  error={!!errors.contact?.email}
                  helperText={errors.contact?.email?.message}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'background.default',
                      borderRadius: '16px',
                    },
                  }}
                />
              </Box>
            )}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Controller
            name="contact.mobileNumber"
            control={control}
            render={({ field }) => (
              <Box>
                <Typography variant="body2" sx={{ mb: 0.75, fontWeight: 500 }}>
                  Mobile number
                </Typography>
                <TextField
                  {...field}
                  placeholder="10-digit mobile number"
                  type="tel"
                  fullWidth
                  error={!!errors.contact?.mobileNumber}
                  helperText={errors.contact?.mobileNumber?.message}
                  sx={{
                    '& .MuiOutlinedInput-root': {
                      backgroundColor: 'background.default',
                      borderRadius: '16px',
                    },
                  }}
                />
              </Box>
            )}
          />
        </Grid>

        <Grid item xs={12}>
          <Controller
            name="contact.whatsappUpdates"
            control={control}
            render={({ field }) => (
              <FormControlLabel
                control={<Checkbox checked={field.value} onChange={field.onChange} />}
                label={
                  <Typography variant="body2" sx={{ color: 'text.secondary', fontSize: '0.875rem' }}>
                    Send order updates on WhatsApp
                  </Typography>
                }
              />
            )}
          />
        </Grid>
      </Grid>
    </Card>
  );
}

