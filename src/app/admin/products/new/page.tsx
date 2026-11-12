import * as React from 'react';
import { Box, Typography } from '@mui/material';
import { ProductForm } from '@/components/admin/ProductForm';

export default function NewProductPage() {
  return (
    <Box sx={{ maxWidth: 840, mx: 'auto' }}>
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: '2rem',
            fontWeight: 500,
            mb: 0.5,
          }}
        >
          Add New Product
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Fill in the details below to add a new cosmetic or skincare item to the store catalog.
        </Typography>
      </Box>

      <ProductForm />
    </Box>
  );
}

