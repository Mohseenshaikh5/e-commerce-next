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
} from '@mui/material';
import { Controller } from 'react-hook-form';
import { LoginFormProps } from './LoginForm.types';
import { useLoginForm } from './useLoginForm';
import {
  formCardSx,
  tabsSx,
  tabItemSx,
  formFieldsSx,
  submitButtonSx,
  demoContainerSx,
  demoButtonSx,
} from './LoginForm.styles';

export const LoginForm = React.memo(function LoginForm({
  sx,
}: LoginFormProps) {
  const {
    tabIndex,
    setTabIndex,
    control,
    handleSubmit,
    errors,
    onSubmit,
    handleDemoAdmin,
  } = useLoginForm();

  return (
    <Card sx={[formCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Tabs
        value={tabIndex}
        onChange={(_, val) => setTabIndex(val)}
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
              <TextField
                {...field}
                label="Password"
                type="password"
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
            sx={submitButtonSx}
          >
            {tabIndex === 0 ? 'Sign In' : 'Create Account'}
          </Button>
        </Box>
      </Box>

      <Box sx={demoContainerSx}>
        <Typography
          variant="caption"
          sx={{ color: 'text.secondary', display: 'block', mb: 1 }}
        >
          Demo Access:
        </Typography>
        <Button
          onClick={handleDemoAdmin}
          variant="outlined"
          color="secondary"
          size="small"
          fullWidth
          sx={demoButtonSx}
        >
          Sign in as Admin
        </Button>
      </Box>
    </Card>
  );
});

