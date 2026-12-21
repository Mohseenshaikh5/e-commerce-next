import type { SxProps, Theme } from '@mui/material';

export interface QueryErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  backHref?: string;
  backLabel?: string;
  sx?: SxProps<Theme>;
}
