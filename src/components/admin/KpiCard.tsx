'use client';

import * as React from 'react';
import { Card, CardContent, Typography, Box, Button } from '@mui/material';
import Link from 'next/link';

interface KpiCardProps {
  title: string;
  value: string | number;
  actionText: string;
  actionHref: string;
}

export const KpiCard = React.memo(function KpiCard({
  title,
  value,
  actionText,
  actionHref,
}: KpiCardProps) {
  return (
    <Card
      sx={{
        borderRadius: '20px',
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: '#FFFFFF',
        p: 2.5,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '100%',
      }}
    >
      <Box>
        <Typography
          variant="caption"
          sx={{
            color: 'text.secondary',
            fontSize: '0.8125rem',
            fontWeight: 500,
            display: 'block',
            mb: 1,
          }}
        >
          {title}
        </Typography>

        <Typography
          variant="h3"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: { xs: '2rem', sm: '2.5rem' },
            fontWeight: 500,
            color: 'text.primary',
            mb: 2,
          }}
        >
          {value}
        </Typography>
      </Box>

      <Button
        component={Link}
        href={actionHref}
        prefetch={true}
        sx={{
          p: 0,
          minHeight: 'auto',
          alignSelf: 'flex-start',
          color: 'text.primary',
          fontSize: '0.8125rem',
          fontWeight: 600,
          textDecoration: 'underline',
          textUnderlineOffset: 3,
          '&:hover': {
            backgroundColor: 'transparent',
            color: 'primary.main',
          },
        }}
      >
        {actionText}
      </Button>
    </Card>
  );
});

