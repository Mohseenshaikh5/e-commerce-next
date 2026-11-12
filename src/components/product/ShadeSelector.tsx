'use client';

import * as React from 'react';
import { Box, Typography, Tooltip } from '@mui/material';
import { Shade } from '@/types/product';

interface ShadeSelectorProps {
  shades: Shade[];
  selectedShade: Shade;
  onSelectShade: (shade: Shade) => void;
}

export function ShadeSelector({
  shades,
  selectedShade,
  onSelectShade,
}: ShadeSelectorProps) {
  if (!shades || shades.length === 0) return null;

  return (
    <Box sx={{ my: 2.5 }}>
      <Typography variant="body2" sx={{ mb: 1.5, fontWeight: 500 }}>
        Shade: <strong>{selectedShade.name}</strong>
      </Typography>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 1.5,
          alignItems: 'center',
        }}
      >
        {shades.map((shade) => {
          const isSelected = shade.id === selectedShade.id;

          return (
            <Tooltip key={shade.id} title={shade.name} arrow>
              <Box
                onClick={() => onSelectShade(shade)}
                role="button"
                tabIndex={0}
                aria-label={`Select shade ${shade.name}`}
                sx={{
                  width: 34,
                  height: 34,
                  borderRadius: '50%',
                  backgroundColor: shade.hex,
                  cursor: 'pointer',
                  position: 'relative',
                  border: isSelected ? '2px solid #FFFFFF' : '1px solid rgba(0,0,0,0.1)',
                  boxShadow: isSelected
                    ? '0 0 0 2px #2A1E1E'
                    : 'none',
                  transition: 'all 0.15s ease-in-out',
                  '&:hover': {
                    transform: 'scale(1.1)',
                  },
                }}
              />
            </Tooltip>
          );
        })}
      </Box>
    </Box>
  );
}

