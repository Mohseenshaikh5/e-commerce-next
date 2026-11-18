'use client';

import * as React from 'react';
import { Card, Box, Typography } from '@mui/material';
import { SalesChartProps } from './SalesChart.types';
import { salesData, maxRevenue } from './SalesChart.constants';
import {
  chartCardSx,
  chartHeaderSx,
  chartTitleSx,
  barAreaSx,
  barColumnSx,
  getBarSx,
} from './SalesChart.styles';

export const SalesChart = React.memo(function SalesChart({
  sx,
}: SalesChartProps) {
  return (
    <Card sx={[chartCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      {/* Chart Header */}
      <Box sx={chartHeaderSx}>
        <Typography variant="h5" sx={chartTitleSx}>
          Sales, last 7 days
        </Typography>

        <Typography variant="caption" sx={{ color: 'text.secondary' }}>
          Revenue per day
        </Typography>
      </Box>

      {/* Bar Visualization */}
      <Box sx={barAreaSx}>
        {salesData.map((item) => {
          const heightPercent = (item.revenue / maxRevenue) * 100;

          return (
            <Box key={item.day} sx={barColumnSx}>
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
              <Box sx={getBarSx(heightPercent)} />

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
