'use client';

import * as React from 'react';
import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';
import { EmptyStateProps } from './EmptyState.types';
import * as styles from './EmptyState.styles';

export function EmptyState({
  title,
  description,
  icon,
  actionText,
  actionHref,
  onAction,
  sx,
  ...props
}: EmptyStateProps) {
  return (
    <Box
      sx={[
        styles.rootContainerSx,
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...props}
    >
      {icon && (
        <Box sx={styles.iconWrapperSx}>
          {icon}
        </Box>
      )}

      <Typography variant="h5" sx={styles.titleSx}>
        {title}
      </Typography>

      <Typography variant="body2" sx={styles.descriptionSx}>
        {description}
      </Typography>

      {actionText && (
        actionHref ? (
          <Button
            component={Link}
            href={actionHref}
            variant="contained"
            color="primary"
          >
            {actionText}
          </Button>
        ) : (
          <Button variant="contained" color="primary" onClick={onAction}>
            {actionText}
          </Button>
        )
      )}
    </Box>
  );
}
