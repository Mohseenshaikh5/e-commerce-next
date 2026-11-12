'use client';

import * as React from 'react';
import { Box, Typography, Button, BoxProps } from '@mui/material';
import Link from 'next/link';

interface EmptyStateProps extends BoxProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  actionText?: string;
  actionHref?: string;
  onAction?: () => void;
}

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
      sx={{
        py: 8,
        px: 3,
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: 'background.paper',
        borderRadius: 4,
        border: '1px dashed',
        borderColor: 'divider',
        ...sx,
      }}
      {...props}
    >
      {icon && (
        <Box
          sx={{
            mb: 2,
            width: 64,
            height: 64,
            borderRadius: '50%',
            backgroundColor: 'blushSurface',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: 'primary.main',
          }}
        >
          {icon}
        </Box>
      )}

      <Typography variant="h5" sx={{ fontWeight: 600, mb: 1 }}>
        {title}
      </Typography>

      <Typography
        variant="body2"
        sx={{ color: 'text.secondary', maxWidth: 440, mb: 3 }}
      >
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

