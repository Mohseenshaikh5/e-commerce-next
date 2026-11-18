'use client';

import * as React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import { TrustStripProps } from './TrustStrip.types';
import { TRUST_ITEMS } from './TrustStrip.constants';
import {
  containerStyles,
  itemRowStyles,
  iconWrapperStyles,
  titleStyles,
  subtitleStyles,
} from './TrustStrip.styles';

export const TrustStrip = React.memo(function TrustStrip(_props: TrustStripProps) {
  return (
    <Box sx={containerStyles}>
      <Grid container spacing={{ xs: 3, md: 4 }}>
        {TRUST_ITEMS.map((item) => (
          <Grid item xs={6} md={3} key={item.title}>
            <Box sx={itemRowStyles}>
              <Box sx={iconWrapperStyles}>
                {item.icon}
              </Box>
              <Box>
                <Typography variant="body2" sx={titleStyles}>
                  {item.title}
                </Typography>
                <Typography variant="caption" sx={subtitleStyles}>
                  {item.subtitle}
                </Typography>
              </Box>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
});

