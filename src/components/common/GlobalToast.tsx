'use client';

import * as React from 'react';
import { Snackbar, Alert } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectNotification, closeNotification } from '@/features/ui/uiSlice';

export const GlobalToast = React.memo(function GlobalToast() {
  const dispatch = useAppDispatch();
  const notification = useAppSelector(selectNotification);

  if (!notification || !notification.open) return null;

  return (
    <Snackbar
      open={notification.open}
      autoHideDuration={3500}
      onClose={() => dispatch(closeNotification())}
      anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
    >
      <Alert
        onClose={() => dispatch(closeNotification())}
        severity={notification.severity}
        variant="filled"
        sx={{
          borderRadius: 3,
          fontWeight: 600,
          boxShadow: '0 8px 24px rgba(42, 30, 30, 0.15)',
        }}
      >
        {notification.message}
      </Alert>
    </Snackbar>
  );
});

