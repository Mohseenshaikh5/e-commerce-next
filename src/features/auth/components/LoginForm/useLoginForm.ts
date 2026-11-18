'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '@/store/hooks';
import { setUser } from '../../store/authSlice';
import { showNotification } from '@/features/ui/uiSlice';
import { loginFormSchema, LoginFormData } from '../../schemas/loginSchema';

export function useLoginForm() {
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

  const onSubmit = React.useCallback(
    (data: LoginFormData) => {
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
    },
    [dispatch, router]
  );

  const handleDemoAdmin = React.useCallback(() => {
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
  }, [dispatch, router]);

  return {
    tabIndex,
    setTabIndex,
    control,
    handleSubmit,
    errors,
    onSubmit,
    handleDemoAdmin,
  };
}

