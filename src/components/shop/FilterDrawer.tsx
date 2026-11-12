'use client';

import * as React from 'react';
import { Drawer, Box, IconButton, Typography, Divider } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { FilterSidebar } from './FilterSidebar';

interface FilterDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function FilterDrawer({ open, onClose }: FilterDrawerProps) {
  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: 320,
          maxWidth: '85vw',
          backgroundColor: 'background.default',
          p: 3,
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <Typography variant="h6" sx={{ fontFamily: 'var(--font-fraunces), serif', fontWeight: 600 }}>
          Filters
        </Typography>
        <IconButton onClick={onClose} aria-label="close filters">
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <Box sx={{ overflowY: 'auto' }}>
        <FilterSidebar />
      </Box>
    </Drawer>
  );
}

