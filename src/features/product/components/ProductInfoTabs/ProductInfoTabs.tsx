'use client';

import * as React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { siteConfig } from '@/config/site';
import { ProductInfoTabsProps } from './ProductInfoTabs.types';
import {
  containerStyles,
  sectionTitleStyles,
  sectionBodyStyles,
} from './ProductInfoTabs.styles';

export const ProductInfoTabs = React.memo(function ProductInfoTabs({
  description,
  howToUse,
  ingredients,
  shippingReturns,
}: ProductInfoTabsProps) {
  const defaultShippingReturns = `Delivered in ${siteConfig.commerce.estimatedDeliveryDays}. Returns accepted within ${siteConfig.commerce.returnsAcceptedDays} days if the product is unused and sealed.`;

  return (
    <Box sx={containerStyles}>
      <Grid container spacing={{ xs: 4, md: 5 }}>
        {/* Description */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography variant="h6" sx={sectionTitleStyles}>
            Description
          </Typography>
          <Typography variant="body2" sx={sectionBodyStyles}>
            {description}
          </Typography>
        </Grid>

        {/* How to use */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography variant="h6" sx={sectionTitleStyles}>
            How to use
          </Typography>
          <Typography variant="body2" sx={sectionBodyStyles}>
            {howToUse ||
              'Apply gently onto desired area as part of your daily skincare or beauty routine.'}
          </Typography>
        </Grid>

        {/* Ingredients */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography variant="h6" sx={sectionTitleStyles}>
            Ingredients
          </Typography>
          <Typography variant="body2" sx={sectionBodyStyles}>
            {ingredients ||
              'Aqua, Glycerin, Caprylic/Capric Triglyceride, Tocopherol, Botanical Extracts, Phenoxyethanol.'}
          </Typography>
        </Grid>

        {/* Shipping & returns */}
        <Grid item xs={12} sm={6} md={3}>
          <Typography variant="h6" sx={sectionTitleStyles}>
            Shipping and returns
          </Typography>
          <Typography variant="body2" sx={sectionBodyStyles}>
            {shippingReturns || defaultShippingReturns}
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
});

