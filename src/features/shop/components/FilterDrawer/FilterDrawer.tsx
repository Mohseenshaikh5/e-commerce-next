'use client';

import * as React from 'react';
import { Drawer, Box, IconButton, Typography, Divider } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { FilterSidebar } from '../FilterSidebar';
import { FilterDrawerProps } from './FilterDrawer.types';
import {
  paperStyles,
  headerRowStyles,
  titleStyles,
  scrollBoxStyles,
} from './FilterDrawer.styles';

export function FilterDrawer({ open, onClose }: FilterDrawerProps) {
  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: paperStyles,
      }}
    >
      <Box sx={headerRowStyles}>
        <Typography variant="h6" sx={titleStyles}>
          Filters
        </Typography>
        <IconButton onClick={onClose} aria-label="close filters">
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <Box sx={scrollBoxStyles}>
        <FilterSidebar />
      </Box>
    </Drawer>
  );
}

