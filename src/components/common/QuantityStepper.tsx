'use client';

import * as React from 'react';
import { Box, IconButton, Typography, BoxProps } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

interface QuantityStepperProps extends Omit<BoxProps, 'onChange'> {
  value: number;
  min?: number;
  max?: number;
  onChange: (value: number) => void;
  size?: 'small' | 'medium';
}

export function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  size = 'medium',
  sx,
  ...props
}: QuantityStepperProps) {
  const isSmall = size === 'small';

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (value > min) {
      onChange(value - 1);
    }
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (value < max) {
      onChange(value + 1);
    }
  };

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderRadius: '999px',
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: 'background.paper',
        px: isSmall ? 1 : 1.5,
        py: isSmall ? 0.25 : 0.5,
        minWidth: isSmall ? 84 : 110,
        height: isSmall ? 36 : 44,
        ...sx,
      }}
      {...props}
    >
      <IconButton
        size="small"
        onClick={handleDecrement}
        disabled={value <= min}
        aria-label="Decrease quantity"
        sx={{
          p: 0.5,
          color: 'text.primary',
          '&.Mui-disabled': { opacity: 0.4 },
        }}
      >
        <RemoveIcon sx={{ fontSize: isSmall ? 16 : 18 }} />
      </IconButton>

      <Typography
        variant="body2"
        sx={{
          fontWeight: 600,
          color: 'text.primary',
          px: 1,
          userSelect: 'none',
          fontSize: isSmall ? '0.875rem' : '0.9375rem',
        }}
      >
        {value}
      </Typography>

      <IconButton
        size="small"
        onClick={handleIncrement}
        disabled={value >= max}
        aria-label="Increase quantity"
        sx={{
          p: 0.5,
          color: 'text.primary',
          '&.Mui-disabled': { opacity: 0.4 },
        }}
      >
        <AddIcon sx={{ fontSize: isSmall ? 16 : 18 }} />
      </IconButton>
    </Box>
  );
}
