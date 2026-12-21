'use client';

import * as React from 'react';
import { Card, Typography, Box, Button } from '@mui/material';
import Link from 'next/link';
import { KpiCardProps } from './KpiCard.types';
import {
  kpiCardSx,
  titleSx,
  valueSx,
  actionButtonSx,
} from './KpiCard.styles';

export const KpiCard = React.memo(function KpiCard({
  title,
  value,
  actionText,
  actionHref,
  sx,
}: KpiCardProps) {
  return (
    <Card sx={[kpiCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box>
        <Typography variant="caption" sx={titleSx}>
          {title}
        </Typography>

        <Typography variant="h3" sx={valueSx}>
          {value}
        </Typography>
      </Box>

      <Button
        component={Link}
        href={actionHref}
        prefetch={true}
        sx={actionButtonSx}
      >
        {actionText}
      </Button>
    </Card>
  );
});

