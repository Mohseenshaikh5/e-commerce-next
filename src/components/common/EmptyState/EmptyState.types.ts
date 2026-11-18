import * as React from 'react';
import { BoxProps } from '@mui/material';

export interface EmptyStateProps extends BoxProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
}

