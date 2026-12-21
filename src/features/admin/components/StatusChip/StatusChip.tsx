'use client';

import * as React from 'react';
import { Chip } from '@mui/material';
import { StatusChipProps } from './StatusChip.types';
import { chipBaseSx, getStatusStyle } from './StatusChip.styles';

export const StatusChip = React.memo(function StatusChip({
  status,
  sx,
  ...props
}: StatusChipProps) {
  const style = getStatusStyle(status);

  return (
    <Chip
      label={status}
      size="small"
      sx={[chipBaseSx, style, ...(Array.isArray(sx) ? sx : [sx])]}
      {...props}
    />
  );
});

