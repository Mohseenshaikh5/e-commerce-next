'use client';

import * as React from 'react';
import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  actionText?: string;
  actionHref?: string;
  align?: 'left' | 'center';
}

export const SectionHeader = React.memo(function SectionHeader({
  title,
  subtitle,
  actionText,
  actionHref,
  align = 'left',
}: SectionHeaderProps) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: align === 'center' ? 'center' : { xs: 'flex-start', sm: 'flex-end' },
        justifyContent: 'space-between',
        mb: { xs: 3, md: 4 },
        textAlign: align,
      }}
    >
      <Box>
        <Typography
          variant="h3"
          component="h2"
          sx={{
            fontSize: { xs: '1.75rem', sm: '2.25rem' },
            fontWeight: 500,
            color: 'text.primary',
          }}
        >
          {title}
        </Typography>
        {subtitle && (
          <Typography
            variant="body1"
            sx={{
              mt: 1,
              color: 'text.secondary',
              maxWidth: 600,
            }}
          >
            {subtitle}
          </Typography>
        )}
      </Box>

      {actionText && actionHref && (
        <Button
          component={Link}
          href={actionHref}
          prefetch={true}
          sx={{
            mt: { xs: 1.5, sm: 0 },
            p: 0,
            minHeight: 'auto',
            color: 'text.primary',
            fontWeight: 600,
            textDecoration: 'underline',
            textUnderlineOffset: 4,
            '&:hover': {
              backgroundColor: 'transparent',
              color: 'primary.main',
            },
          }}
        >
          {actionText}
        </Button>
      )}
    </Box>
  );
});

