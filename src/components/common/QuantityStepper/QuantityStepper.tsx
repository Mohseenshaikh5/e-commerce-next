'use client';

import * as React from 'react';
import { Box, IconButton, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import { QuantityStepperProps } from './QuantityStepper.types';
import * as styles from './QuantityStepper.styles';
import { useQuantityStepper } from './useQuantityStepper';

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
  const { canDecrement, canIncrement, handleDecrement, handleIncrement } =
    useQuantityStepper(value, min, max, onChange);

  return (
    <Box
      sx={[
        styles.containerSx(isSmall),
        ...(Array.isArray(sx) ? sx : [sx]),
      ]}
      {...props}
    >
      <IconButton
        size="small"
        onClick={handleDecrement}
        disabled={!canDecrement}
        aria-label="Decrease quantity"
        sx={styles.buttonSx}
      >
        <RemoveIcon fontSize="small" sx={{ fontSize: isSmall ? 16 : 18 }} />
      </IconButton>

      <Typography
        component="span"
        sx={styles.valueSx(isSmall)}
      >
        {value}
      </Typography>

      <IconButton
        size="small"
        onClick={handleIncrement}
        disabled={!canIncrement}
        aria-label="Increase quantity"
        sx={styles.buttonSx}
      >
        <AddIcon fontSize="small" sx={{ fontSize: isSmall ? 16 : 18 }} />
      </IconButton>
    </Box>
  );
}
