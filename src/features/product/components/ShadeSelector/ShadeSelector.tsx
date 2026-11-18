'use client';

import * as React from 'react';
import { Box, Typography, Tooltip } from '@mui/material';
import { ShadeSelectorProps } from './ShadeSelector.types';
import {
  containerStyles,
  labelStyles,
  swatchesRowStyles,
  getSwatchStyles,
} from './ShadeSelector.styles';

export function ShadeSelector({
  shades,
  selectedShade,
  onSelectShade,
}: ShadeSelectorProps) {
  if (!shades || shades.length === 0) return null;

  return (
    <Box sx={containerStyles}>
      <Typography variant="body2" sx={labelStyles}>
        Shade: <strong>{selectedShade.name}</strong>
      </Typography>

      <Box sx={swatchesRowStyles}>
        {shades.map((shade) => {
          const isSelected = shade.id === selectedShade.id;

          return (
            <Tooltip key={shade.id} title={shade.name} arrow>
              <Box
                onClick={() => onSelectShade(shade)}
                role="button"
                tabIndex={0}
                aria-label={`Select shade ${shade.name}`}
                sx={getSwatchStyles(shade.hex, isSelected)}
              />
            </Tooltip>
          );
        })}
      </Box>
    </Box>
  );
}

