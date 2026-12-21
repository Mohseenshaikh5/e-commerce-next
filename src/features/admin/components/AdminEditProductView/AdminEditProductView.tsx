'use client';

import * as React from 'react';
import Link from 'next/link';
import { Box, Button, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import { ProfileSkeleton, QueryErrorState } from '@/components/common';
import { useGetProductBySlugQuery } from '@/store/api/productsApi';
import { ProductForm } from '../ProductForm';
import type { AdminEditProductViewProps } from './AdminEditProductView.types';

export const AdminEditProductView = React.memo(function AdminEditProductView({
  slug,
  sx,
}: AdminEditProductViewProps) {
  const {
    data: product,
    isLoading,
    isError,
    refetch,
  } = useGetProductBySlugQuery(slug, { skip: !slug });

  return (
    <Box sx={[{ maxWidth: 1120, mx: 'auto' }, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontWeight: 500,
              fontSize: { xs: '1.75rem', sm: '2.25rem' },
            }}
          >
            Edit Product
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Update pricing, inventory, multi-image gallery, and visibility status.
          </Typography>
        </Box>

        <Button
          component={Link}
          href="/admin/products"
          variant="outlined"
          color="secondary"
          startIcon={<ArrowBackIcon />}
          sx={{ borderRadius: '999px' }}
        >
          Back to catalogue
        </Button>
      </Box>

      {isLoading ? (
        <ProfileSkeleton />
      ) : isError || !product ? (
        <QueryErrorState
          title="Unable to load product"
          message="We couldn't find or load that product record."
          onRetry={refetch}
          backHref="/admin/products"
          backLabel="Back to Products"
        />
      ) : (
        <ProductForm mode="edit" initialProduct={product} />
      )}
    </Box>
  );
});
