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
import { Controller } from 'react-hook-form';
import { ContactFormProps } from './ContactForm.types';
import {
  stepCardSx,
  stepHeaderSx,
  stepNumberSx,
  stepTitleSx,
  inputFieldSx,
} from './ContactForm.styles';

export const ContactForm = React.memo(function ContactForm({
  control,
  errors,
}: ContactFormProps) {
  return (
    <Card sx={stepCardSx}>
      <Box sx={stepHeaderSx}>
        <Box sx={stepNumberSx}>2</Box>
        <Typography variant="h5" sx={stepTitleSx}>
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
                  sx={inputFieldSx}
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
                  sx={inputFieldSx}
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
                control={
                  <Checkbox checked={field.value} onChange={field.onChange} />
                }
                label={
                  <Typography
                    variant="body2"
                    sx={{ color: 'text.secondary', fontSize: '0.875rem' }}
                  >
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
});

