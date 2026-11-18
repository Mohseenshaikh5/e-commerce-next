'use client';

import * as React from 'react';
import { Snackbar, Alert } from '@mui/material';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectNotification, closeNotification } from '@/features/ui/uiSlice';
import * as styles from './GlobalToast.styles';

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
        sx={styles.alertSx}
      >
        {notification.message}
      </Alert>
    </Snackbar>
  );
});

