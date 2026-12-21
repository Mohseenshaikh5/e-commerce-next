'use client';

import * as React from 'react';
import { Box, Typography } from '@mui/material';
import { ProductForm } from '../ProductForm';
import { AdminNewProductViewProps } from './AdminNewProductView.types';
import { adminNewProductViewStyles as styles } from './AdminNewProductView.styles';

export const AdminNewProductView: React.FC<AdminNewProductViewProps> = () => {
  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h3" component="h1" sx={styles.title}>
          Add New Product
        </Typography>
        <Typography variant="body2" sx={styles.subtitle}>
          Fill in the details below to add a new cosmetic or skincare item to the store catalog.
        </Typography>
      </Box>

      <ProductForm />
    </Box>
  );
};

