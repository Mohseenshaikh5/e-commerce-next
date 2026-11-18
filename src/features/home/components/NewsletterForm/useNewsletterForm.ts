'use client';

import * as React from 'react';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export function useNewsletterForm() {
  const dispatch = useAppDispatch();
  const [email, setEmail] = React.useState('');
  const [submitted, setSubmitted] = React.useState(false);
  const [error, setError] = React.useState('');

  const handleEmailChange = (val: string) => {
    setEmail(val);
    if (error) setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address');
      return;
    }

    setSubmitted(true);
    dispatch(
      showNotification({
        message: 'Welcome to the Glow list! Check your inbox for updates.',
        severity: 'success',
      })
    );
    setEmail('');
  };

  return {
    email,
    submitted,
    error,
    handleEmailChange,
    handleSubmit,
  };
}

