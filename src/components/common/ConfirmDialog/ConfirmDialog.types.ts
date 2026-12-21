export interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => unknown;
  onCancel: () => void;
  severity?: 'primary' | 'error';
  loading?: boolean;
}

