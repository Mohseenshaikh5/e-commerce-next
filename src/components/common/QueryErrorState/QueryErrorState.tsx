'use client';

import React from 'react';
import Link from 'next/link';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import RefreshIcon from '@mui/icons-material/Refresh';
import type { QueryErrorStateProps } from './QueryErrorState.types';
import {
  errorActionsStyles,
  errorContainerStyles,
  errorIconCircleStyles,
} from './QueryErrorState.styles';

export const QueryErrorState: React.FC<QueryErrorStateProps> = ({
  title = 'Unable to load this section',
  message = 'A temporary connection issue prevented loading the latest data. Please try again.',
  onRetry,
  retryLabel = 'Try again',
  backHref,
  backLabel = 'Go back',
  sx,
}) => {
  return (
    <Box role="alert" aria-live="polite" sx={[errorContainerStyles, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box sx={errorIconCircleStyles}>
        <ErrorOutlineIcon fontSize="medium" aria-hidden="true" />
      </Box>
      <Typography variant="h6" fontWeight={700} gutterBottom>
        {title}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ maxWidth: 420 }}>
        {message}
      </Typography>

      {(onRetry || backHref) && (
        <Box sx={errorActionsStyles}>
          {onRetry && (
            <Button
              variant="contained"
              color="primary"
              startIcon={<RefreshIcon />}
              onClick={onRetry}
            >
              {retryLabel}
            </Button>
          )}
          {backHref && (
            <Button component={Link} href={backHref} variant="outlined" color="secondary">
              {backLabel}
            </Button>
          )}
        </Box>
      )}
    </Box>
  );
};
