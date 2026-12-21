'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch } from '@/store/hooks';
import { useRegisterUserMutation } from '@/store/api/adminApi';
import { setUser } from '../../store/authSlice';
import { showNotification } from '@/features/ui/uiSlice';
import {
  registerFormSchema,
  RegisterFormData,
} from '../../schemas/loginSchema';

export function useRegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [registerUser, { isLoading: isSubmitting }] = useRegisterUserMutation();

  const redirectPath = React.useMemo(() => {
    const raw = searchParams?.get('redirect');
    if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
      return raw;
    }
    return null;
  }, [searchParams]);

  const loginHref = React.useMemo(
    () =>
      redirectPath
        ? `/login?redirect=${encodeURIComponent(redirectPath)}`
        : '/login',
    [redirectPath]
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      password: '',
      confirmPassword: '',
      acceptTerms: false,
    },
  });

  const onSubmit = React.useCallback(
    async (data: RegisterFormData) => {
      if (isSubmitting) return;
      try {
        const user = await registerUser({
          firstName: data.firstName.trim(),
          lastName: data.lastName.trim(),
          email: data.email.trim(),
          phone: data.phone.trim(),
          password: data.password,
          confirmPassword: data.confirmPassword,
          acceptTerms: data.acceptTerms,
        }).unwrap();

        dispatch(setUser(user));
        dispatch(
          showNotification({
            message: 'Welcome to Glow! Your account has been created.',
            severity: 'success',
          })
        );
        router.push(redirectPath || '/account');
      } catch (err: unknown) {
        const errorObj = err as { data?: { error?: { message?: string } } };
        const msg =
          errorObj?.data?.error?.message ||
          'Registration failed. Please verify your details and try again.';
        dispatch(
          showNotification({
            message: msg,
            severity: 'error',
          })
        );
      }
    },
    [isSubmitting, registerUser, dispatch, router, redirectPath]
  );

  return {
    control,
    handleSubmit,
    errors,
    onSubmit,
    isSubmitting,
    loginHref,
  };
}
