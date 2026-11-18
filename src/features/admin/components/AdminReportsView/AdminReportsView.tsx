'use client';

import * as React from 'react';
import { Box, Typography, Grid } from '@mui/material';
import { SalesChart } from '../SalesChart';
import { KpiCard } from '../KpiCard';
import { AdminReportsViewProps } from './AdminReportsView.types';
import { adminReportsViewStyles as styles } from './AdminReportsView.styles';

export const AdminReportsView: React.FC<AdminReportsViewProps> = () => {
  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h3" component="h1" sx={styles.title}>
          Sales & Analytics Reports
        </Typography>
        <Typography variant="body2" sx={styles.subtitle}>
          Weekly performance, conversion rates, and revenue breakdowns.
        </Typography>
      </Box>

      <Grid container spacing={3} sx={styles.grid}>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Total Revenue (7d)"
            value="₹1,00,450"
            actionText="Download CSV"
            actionHref="#"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Average Order Value"
            value="₹780"
            actionText="View trend"
            actionHref="#"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Conversion Rate"
            value="3.8%"
            actionText="Funnel details"
            actionHref="#"
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <KpiCard
            title="Return Rate"
            value="1.2%"
            actionText="Return log"
            actionHref="#"
          />
        </Grid>
      </Grid>

      <SalesChart />
    </Box>
  );
};
