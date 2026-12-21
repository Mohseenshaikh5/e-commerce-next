'use client';

import * as React from 'react';
import {
  Drawer,
  Box,
  IconButton,
  Typography,
  Divider,
  Button,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { FilterSidebar } from '../FilterSidebar';
import { FilterDrawerProps } from './FilterDrawer.types';
import {
  paperStyles,
  headerRowStyles,
  titleStyles,
  scrollBoxStyles,
  footerBoxStyles,
} from './FilterDrawer.styles';

export function FilterDrawer({ open, onClose }: FilterDrawerProps) {
  const theme = useTheme();
  const isXs = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Drawer
      anchor={isXs ? 'bottom' : 'left'}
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

      <Box sx={footerBoxStyles}>
        <Button variant="contained" color="primary" fullWidth onClick={onClose}>
          View Results
        </Button>
      </Box>
    </Drawer>
  );
}

