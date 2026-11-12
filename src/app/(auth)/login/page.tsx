'use client';

import * as React from 'react';
import {
  Box,
  Container,
  Card,
  Typography,
  TextField,
  Button,
  Tab,
  Tabs,
} from '@mui/material';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginFormSchema, LoginFormData } from '@/lib/validators';
import { useAppDispatch } from '@/store/hooks';
import { setUser } from '@/features/auth/authSlice';
import { showNotification } from '@/features/ui/uiSlice';
import { siteConfig } from '@/config/site';

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [tabIndex, setTabIndex] = React.useState(0);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: 'aisha.kapoor@example.com',
      password: 'password123',
    },
  });

  const onSubmit = (data: LoginFormData) => {
    dispatch(
      setUser({
        id: 'usr-1',
        name: 'Aisha Kapoor',
        email: data.email,
        phone: '9876543210',
        role: 'customer',
      })
    );

    dispatch(
      showNotification({
        message: 'Signed in successfully! Welcome back.',
        severity: 'success',
      })
    );

    router.push('/account');
  };

  const handleDemoAdmin = () => {
    dispatch(
      setUser({
        id: 'admin-1',
        name: 'Store Administrator',
        email: 'admin@glowcosmetics.com',
        role: 'admin',
      })
    );
    dispatch(
      showNotification({
        message: 'Signed in as Store Administrator!',
        severity: 'success',
      })
    );
    router.push('/admin');
  };

  return (
    <Container maxWidth="xs" sx={{ py: 10 }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
          <Typography
            variant="h3"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontWeight: 600,
              fontSize: '2.5rem',
              mb: 1,
            }}
          >
            {siteConfig.name}
          </Typography>
        </Link>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Sign in to your beauty profile
        </Typography>
      </Box>

      <Card
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          p: 3.5,
          backgroundColor: '#FFFFFF',
        }}
      >
        <Tabs
          value={tabIndex}
          onChange={(_, val) => setTabIndex(val)}
          variant="fullWidth"
          sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Tab label="Sign In" sx={{ fontWeight: 600 }} />
          <Tab label="Register" sx={{ fontWeight: 600 }} />
        </Tabs>

        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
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
              sx={{ borderRadius: '999px', py: 1.25, mt: 1 }}
            >
              {tabIndex === 0 ? 'Sign In' : 'Create Account'}
            </Button>
          </Box>
        </Box>

        <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid', borderColor: 'divider', textAlign: 'center' }}>
          <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mb: 1 }}>
            Demo Access:
          </Typography>
          <Button
            onClick={handleDemoAdmin}
            variant="outlined"
            color="secondary"
            size="small"
            fullWidth
            sx={{ borderRadius: '999px' }}
          >
            Sign in as Admin
          </Button>
        </Box>
      </Card>
    </Container>
  );
}

