'use client';

import * as React from 'react';
import Link from 'next/link';
import {
  Box,
  Button,
  Card,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  FormHelperText,
  Grid,
  TextField,
  Typography,
} from '@mui/material';
import { Controller } from 'react-hook-form';
import { PasswordTextField } from '../PasswordTextField';
import { RegisterFormProps } from './RegisterForm.types';
import { useRegisterForm } from './useRegisterForm';
import {
  footerSwitchSx,
  formFieldsSx,
  registerCardSx,
  submitButtonSx,
} from './RegisterForm.styles';

export const RegisterForm = React.memo(function RegisterForm({
  sx,
}: RegisterFormProps) {
  const {
    control,
    handleSubmit,
    errors,
    onSubmit,
    isSubmitting,
    loginHref,
  } = useRegisterForm();

  return (
    <Card sx={[registerCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <Box sx={formFieldsSx}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Controller
                name="firstName"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="First Name *"
                    autoComplete="given-name"
                    fullWidth
                    error={!!errors.firstName}
                    helperText={errors.firstName?.message}
                  />
                )}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Controller
                name="lastName"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Last Name *"
                    autoComplete="family-name"
                    fullWidth
                    error={!!errors.lastName}
                    helperText={errors.lastName?.message}
                  />
                )}
              />
            </Grid>
          </Grid>

          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Email Address *"
                type="email"
                autoComplete="email"
                fullWidth
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            )}
          />

          <Controller
            name="phone"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Mobile Number *"
                type="tel"
                autoComplete="tel"
                placeholder="10-digit mobile number"
                fullWidth
                error={!!errors.phone}
                helperText={errors.phone?.message}
              />
            )}
          />

          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <PasswordTextField
                {...field}
                label="Password *"
                autoComplete="new-password"
                fullWidth
                error={!!errors.password}
                helperText={
                  errors.password?.message ||
                  'Min 8 characters with uppercase, lowercase & number'
                }
              />
            )}
          />

          <Controller
            name="confirmPassword"
            control={control}
            render={({ field }) => (
              <PasswordTextField
                {...field}
                label="Confirm Password *"
                autoComplete="new-password"
                fullWidth
                error={!!errors.confirmPassword}
                helperText={errors.confirmPassword?.message}
              />
            )}
          />

          <Box>
            <Controller
              name="acceptTerms"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={Boolean(field.value)}
                      onChange={(e) => field.onChange(e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="body2" color="text.secondary">
                      I accept the Terms &amp; Conditions and Privacy Policy.
                    </Typography>
                  }
                />
              )}
            />
            {errors.acceptTerms && (
              <FormHelperText error sx={{ ml: 1.5 }}>
                {errors.acceptTerms.message}
              </FormHelperText>
            )}
          </Box>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={isSubmitting}
            sx={submitButtonSx}
          >
            {isSubmitting ? (
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CircularProgress size={20} color="inherit" />
                <span>Creating account...</span>
              </Box>
            ) : (
              'Create Account'
            )}
          </Button>
        </Box>
      </Box>

      <Box sx={footerSwitchSx}>
        <Typography variant="body2" color="text.secondary">
          Already have an account?{' '}
          <Link
            href={loginHref}
            style={{
              color: '#B5485D',
              fontWeight: 600,
              textDecoration: 'none',
            }}
          >
            Sign In
          </Link>
        </Typography>
      </Box>
    </Card>
  );
});
