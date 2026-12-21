'use client';

import * as React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Button,
} from '@mui/material';
import { ActionButton } from '../ActionButton';
import { ConfirmDialogProps } from './ConfirmDialog.types';
import * as styles from './ConfirmDialog.styles';

export function ConfirmDialog({
  open,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  severity = 'primary',
  loading = false,
}: ConfirmDialogProps) {
  return (
    <Dialog
      open={open}
      onClose={loading ? undefined : onCancel}
      PaperProps={{
        sx: styles.paperSx,
      }}
    >
      <DialogTitle sx={styles.titleSx}>
        {title}
      </DialogTitle>
      <DialogContent>
        <DialogContentText sx={styles.messageSx}>
          {message}
        </DialogContentText>
      </DialogContent>
      <DialogActions sx={styles.actionsSx}>
        <Button onClick={onCancel} variant="outlined" color="inherit" disabled={loading}>
          {cancelText}
        </Button>
        <ActionButton
          loading={loading}
          onClick={onConfirm}
          variant="contained"
          color={severity === 'error' ? 'error' : 'primary'}
          autoFocus
        >
          {confirmText}
        </ActionButton>
      </DialogActions>
    </Dialog>
  );
}

