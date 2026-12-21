'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '@/store/hooks';
import { useLoginUserMutation } from '@/store/api/adminApi';
import { setUser } from '../../store/authSlice';
import { showNotification } from '@/features/ui/uiSlice';
import { loginFormSchema, LoginFormData } from '../../schemas/loginSchema';

export function useLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [loginUser, { isLoading: isSubmitting }] = useLoginUserMutation();

  const redirectPath = React.useMemo(() => {
    const raw = searchParams?.get('redirect');
    if (
      raw &&
      raw.startsWith('/') &&
      !raw.startsWith('//') &&
      !raw.startsWith('/admin')
    ) {
      return raw;
    }
    return null;
  }, [searchParams]);

  const registerHref = React.useMemo(
    () =>
      redirectPath
        ? `/register?redirect=${encodeURIComponent(redirectPath)}`
        : '/register',
    [redirectPath]
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: 'aisha.k@example.com',
      password: 'Customer@123',
    },
  });

  const onSubmit = React.useCallback(
    async (data: LoginFormData) => {
      if (isSubmitting) return;
      try {
        const user = await loginUser({
          ...data,
          portal: 'customer',
        }).unwrap();

        dispatch(setUser(user));
        dispatch(
          showNotification({
            message: 'Signed in successfully! Welcome back.',
            severity: 'success',
          })
        );
        router.push(redirectPath || '/account');
      } catch (err: unknown) {
        const errorObj = err as { data?: { error?: { message?: string } } };
        const msg =
          errorObj?.data?.error?.message ||
          'Authentication failed. Please check your credentials.';
        dispatch(
          showNotification({
            message: msg,
            severity: 'error',
          })
        );
      }
    },
    [isSubmitting, loginUser, dispatch, router, redirectPath]
  );

  const handleTabChange = React.useCallback(
    (nextTab: number) => {
      if (nextTab === 1) {
        router.push(registerHref);
      }
    },
    [router, registerHref]
  );

  return {
    tabIndex: 0,
    handleTabChange,
    registerHref,
    control,
    handleSubmit,
    errors,
    onSubmit,
    isSubmitting,
  };
}
