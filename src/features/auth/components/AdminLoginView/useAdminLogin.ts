'use client';

import * as React from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { useLoginUserMutation } from '@/store/api/adminApi';
import {
  selectAdminAuthChecked,
  selectIsAdmin,
  setAdminUser,
} from '../../store/authSlice';
import { showNotification } from '@/features/ui/uiSlice';
import { loginFormSchema, LoginFormData } from '../../schemas/loginSchema';

export function useAdminLogin() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const adminAuthChecked = useAppSelector(selectAdminAuthChecked);
  const isAdmin = useAppSelector(selectIsAdmin);
  const [loginUser, { isLoading: isSubmitting }] = useLoginUserMutation();

  const redirectPath = React.useMemo(() => {
    const raw = searchParams?.get('redirect');
    if (
      raw &&
      raw.startsWith('/admin') &&
      !raw.startsWith('//') &&
      raw !== '/admin/login'
    ) {
      return raw;
    }
    return '/admin';
  }, [searchParams]);

  React.useEffect(() => {
    if (adminAuthChecked && isAdmin) {
      router.replace(redirectPath);
    }
  }, [adminAuthChecked, isAdmin, router, redirectPath]);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = React.useCallback(
    async (data: LoginFormData) => {
      if (isSubmitting) return;
      try {
        const user = await loginUser({
          ...data,
          portal: 'admin',
        }).unwrap();

        dispatch(setAdminUser(user));
        dispatch(
          showNotification({
            message: 'Signed in to Store Admin Dashboard.',
            severity: 'success',
          })
        );
        router.replace(redirectPath);
      } catch (err: unknown) {
        const errorObj = err as { data?: { error?: { message?: string } } };
        const msg =
          errorObj?.data?.error?.message ||
          'Admin authentication failed. Please verify your credentials.';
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

  return {
    control,
    handleSubmit,
    errors,
    onSubmit,
    isSubmitting,
  };
}
