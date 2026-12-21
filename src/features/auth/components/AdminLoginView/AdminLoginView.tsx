'use client';

import * as React from 'react';
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Container,
  TextField,
  Typography,
} from '@mui/material';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Link from 'next/link';
import { Controller } from 'react-hook-form';
import { siteConfig } from '@/config/site';
import { PasswordTextField } from '../PasswordTextField';
import { useAdminLogin } from './useAdminLogin';

export const AdminLoginView = React.memo(function AdminLoginView() {
  const { control, handleSubmit, errors, onSubmit, isSubmitting } =
    useAdminLogin();

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FBF4F1',
        py: { xs: 4, sm: 6 },
        px: 2,
      }}
    >
      <Container maxWidth="xs" disableGutters>
        <Box sx={{ textAlign: 'center', mb: 3.5 }}>
          <Typography
            variant="h3"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontWeight: 600,
              color: 'text.primary',
              mb: 1,
            }}
          >
            {siteConfig.name}
          </Typography>
          <Chip
            icon={<AdminPanelSettingsOutlinedIcon sx={{ fontSize: 16 }} />}
            label="STORE ADMIN PORTAL"
            size="small"
            sx={{
              backgroundColor: '#2A1E1E',
              color: '#FFFFFF',
              fontWeight: 700,
              fontSize: '0.7rem',
              letterSpacing: '0.08em',
              mb: 1.5,
              '& .MuiChip-icon': { color: '#F3C7CE' },
            }}
          />
          <Typography variant="body2" color="text.secondary">
            Sign in with your administrator credentials to manage the store.
          </Typography>
        </Box>

        <Card
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 4,
            border: '1px solid',
            borderColor: 'divider',
            backgroundColor: '#FFFFFF',
            boxShadow: '0 12px 32px rgba(42, 30, 30, 0.06)',
          }}
        >
          <Box component="form" onSubmit={handleSubmit(onSubmit)} noValidate>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
              <Controller
                name="email"
                control={control}
                render={({ field }) => (
                  <TextField
                    {...field}
                    label="Admin email address"
                    type="email"
                    autoComplete="email"
                    placeholder="admin@glowandco.com"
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
                color="secondary"
                fullWidth
                size="large"
                disabled={isSubmitting}
                sx={{
                  mt: 0.5,
                  minHeight: 48,
                  borderRadius: '999px',
                  fontWeight: 600,
                }}
              >
                {isSubmitting ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <CircularProgress size={20} color="inherit" />
                    <span>Signing in...</span>
                  </Box>
                ) : (
                  'Sign In to Dashboard'
                )}
              </Button>
            </Box>
          </Box>
        </Card>

        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Button
            component={Link}
            href="/"
            startIcon={<ArrowBackIcon fontSize="small" />}
            size="small"
            sx={{ color: 'text.secondary', fontWeight: 500 }}
          >
            Back to storefront
          </Button>
        </Box>
      </Container>
    </Box>
  );
});
