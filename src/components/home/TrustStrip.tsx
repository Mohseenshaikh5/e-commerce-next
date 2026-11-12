'use client';

import * as React from 'react';
import { Box, Grid, Typography } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import AutorenewOutlinedIcon from '@mui/icons-material/AutorenewOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

const trustItems = [
  {
    title: 'Free shipping',
    subtitle: 'On eligible orders',
    icon: <LocalShippingOutlinedIcon sx={{ fontSize: 24 }} />,
  },
  {
    title: 'Authentic products',
    subtitle: 'Sourced from brands',
    icon: <ShieldOutlinedIcon sx={{ fontSize: 24 }} />,
  },
  {
    title: 'Easy returns',
    subtitle: 'Simple return requests',
    icon: <AutorenewOutlinedIcon sx={{ fontSize: 24 }} />,
  },
  {
    title: 'Secure payments',
    subtitle: 'UPI, cards, COD',
    icon: <LockOutlinedIcon sx={{ fontSize: 24 }} />,
  },
];

export const TrustStrip = React.memo(function TrustStrip() {
  return (
    <Box
      sx={{
        py: 4,
        my: 2,
        borderTop: '1px solid',
        borderBottom: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Grid container spacing={{ xs: 3, md: 4 }}>
        {trustItems.map((item) => (
          <Grid item xs={6} md={3} key={item.title}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box
                sx={{
                  color: 'primary.main',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                {item.icon}
              </Box>
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 700,
                    color: 'text.primary',
                    lineHeight: 1.25,
                    fontSize: { xs: '0.875rem', sm: '0.9375rem' },
                  }}
                >
                  {item.title}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color: 'text.secondary',
                    fontSize: '0.8125rem',
                    lineHeight: 1.2,
                  }}
                >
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
