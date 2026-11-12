'use client';

import * as React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { siteConfig } from '@/config/site';

interface ProductInfoTabsProps {
  description: string;
  howToUse?: string;
  ingredients?: string;
  shippingReturns?: string;
}

export const ProductInfoTabs = React.memo(function ProductInfoTabs({
  description,
  howToUse,
  ingredients,
  shippingReturns,
}: ProductInfoTabsProps) {
  const defaultShippingReturns = `Delivered in ${siteConfig.commerce.estimatedDeliveryDays}. Returns accepted within ${siteConfig.commerce.returnsAcceptedDays} days if the product is unused and sealed.`;

  return (
    <Box sx={{ mt: 8, pt: 6, borderTop: '1px solid', borderColor: 'divider' }}>
      <Grid container spacing={{ xs: 4, md: 5 }}>
        {/* Description */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography
            variant="h6"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontSize: '1.25rem',
              fontWeight: 600,
              mb: 1.5,
            }}
          >
            Description
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            {description}
          </Typography>
        </Grid>

        {/* How to use */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography
            variant="h6"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontSize: '1.25rem',
              fontWeight: 600,
              mb: 1.5,
            }}
          >
            How to use
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            {howToUse ||
              'Apply gently onto desired area as part of your daily skincare or beauty routine.'}
          </Typography>
        </Grid>

        {/* Ingredients */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography
            variant="h6"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontSize: '1.25rem',
              fontWeight: 600,
              mb: 1.5,
            }}
          >
            Ingredients
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            {ingredients ||
              'Aqua, Glycerin, Caprylic/Capric Triglyceride, Tocopherol, Botanical Extracts, Phenoxyethanol.'}
          </Typography>
        </Grid>

        {/* Shipping & returns */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography
            variant="h6"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontSize: '1.25rem',
              fontWeight: 600,
              mb: 1.5,
            }}
          >
            Shipping and returns
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
            {shippingReturns || defaultShippingReturns}
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
});

