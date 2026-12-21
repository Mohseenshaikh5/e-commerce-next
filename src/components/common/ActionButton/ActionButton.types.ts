import { ButtonProps } from '@mui/material/Button';
import { MouseEvent } from 'react';

export interface ActionButtonProps extends Omit<ButtonProps, 'onClick'> {
  /** External pending state (e.g. from RTK Query mutation `isLoading` or form `isSubmitting`). */
  loading?: boolean;
  /** Optional text displayed while pending. When omitted, children remain visible beside the spinner. */
  loadingText?: string;
  /** Spinner diameter in pixels. Defaults to 16. */
  spinnerSize?: number;
  /** Supports both synchronous and async handlers with built-in double-click protection. */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => unknown;
}
