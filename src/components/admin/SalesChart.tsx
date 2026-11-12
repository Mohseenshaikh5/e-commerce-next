'use client';

import * as React from 'react';
import { Card, Box, Typography } from '@mui/material';

const salesData = [
  { day: 'Mon', revenue: 9000, label: '₹9k' },
  { day: 'Tue', revenue: 13000, label: '₹13k' },
  { day: 'Wed', revenue: 11000, label: '₹11k' },
  { day: 'Thu', revenue: 16000, label: '₹16k' },
  { day: 'Fri', revenue: 14000, label: '₹14k' },
  { day: 'Sat', revenue: 19000, label: '₹19k' },
  { day: 'Sun', revenue: 18000, label: '₹18k' },
];

export const SalesChart = React.memo(function SalesChart() {
  const maxRevenue = 20000;

  return (
    <Card
      sx={{
        borderRadius: '24px',
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: '#FFFFFF',
        p: { xs: 2.5, sm: 3.5 },
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Chart Header */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          mb: 4,
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontWeight: 600,
            fontSize: '1.25rem',
          }}
        >
          Sales, last 7 days
        </Typography>

        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          Revenue per day
        </Typography>
      </Box>

      {/* Bar Visualization */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          height: 180,
          pt: 3,
          gap: 1.5,
        }}
      >
        {salesData.map((item) => {
          const heightPercent = (item.revenue / maxRevenue) * 100;

          return (
            <Box
              key={item.day}
              sx={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                height: '100%',
                justifyContent: 'flex-end',
              }}
            >
              {/* Value label on top of bar */}
              <Typography
                variant="caption"
                sx={{
                  fontWeight: 600,
                  fontSize: '0.75rem',
                  color: 'text.primary',
                  mb: 0.75,
                }}
              >
                {item.label}
              </Typography>

              {/* Bar */}
              <Box
                sx={{
                  width: '100%',
                  maxWidth: 42,
                  height: `${heightPercent}%`,
                  backgroundColor: 'primary.main', // #B5485D
                  borderRadius: '6px 6px 0 0',
                  transition: 'height 0.4s ease, opacity 0.2s ease',
                  '&:hover': {
                    opacity: 0.85,
                  },
                }}
              />

              {/* Day label */}
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontSize: '0.75rem',
                  mt: 1,
                }}
              >
                {item.day}
              </Typography>
            </Box>
          );
        })}
      </Box>
    </Card>
  );
});

