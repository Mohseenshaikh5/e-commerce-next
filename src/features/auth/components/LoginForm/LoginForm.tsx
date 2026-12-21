'use client';

import * as React from 'react';
import {
  Box,
  Card,
  Typography,
  TextField,
  Button,
  Tab,
  Tabs,
  CircularProgress,
} from '@mui/material';
import Link from 'next/link';
import { Controller } from 'react-hook-form';
import { PasswordTextField } from '../PasswordTextField';
import { LoginFormProps } from './LoginForm.types';
import { useLoginForm } from './useLoginForm';
import {
  formCardSx,
  tabsSx,
  tabItemSx,
  formFieldsSx,
  submitButtonSx,
} from './LoginForm.styles';

export const LoginForm = React.memo(function LoginForm({
  sx,
}: LoginFormProps) {
  const {
    tabIndex,
    handleTabChange,
    registerHref,
    control,
    handleSubmit,
    errors,
    onSubmit,
    isSubmitting,
  } = useLoginForm();

  return (
    <Card sx={[formCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Tabs
        value={tabIndex}
        onChange={(_, val) => handleTabChange(val)}
        variant="fullWidth"
        sx={tabsSx}
      >
        <Tab label="Sign In" sx={tabItemSx} />
        <Tab label="Register" sx={tabItemSx} />
      </Tabs>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <Box sx={formFieldsSx}>
          <Controller
            name="email"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Email address"
                type="email"
                autoComplete="email"
                fullWidth
                error={!!errors.email}
                helperText={errors.email?.message}
              />
            )}
          />

          <Controller
            name="password"
            control={control}
            render={({ field }) => (
              <PasswordTextField
                {...field}
                label="Password"
                autoComplete="current-password"
                fullWidth
                error={!!errors.password}
                helperText={errors.password?.message}
              />
            )}
          />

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
                <span>Signing in...</span>
              </Box>
            ) : (
              'Sign In'
            )}
          </Button>
        </Box>
      </Box>

      <Box sx={{ mt: 2.5, textAlign: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          New to Glow?{' '}
          <Link
            href={registerHref}
            style={{ color: '#B5485D', fontWeight: 600, textDecoration: 'none' }}
          >
            Create an account
          </Link>
        </Typography>
      </Box>
    </Card>
  );
});
