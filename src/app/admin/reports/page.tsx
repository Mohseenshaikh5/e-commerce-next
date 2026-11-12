'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Grid,
} from '@mui/material';
import { SalesChart } from '@/components/admin/SalesChart';
import { KpiCard } from '@/components/admin/KpiCard';

export default function AdminReportsPage() {
  return (
    <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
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
          Sales & Analytics Reports
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Weekly performance, conversion rates, and revenue breakdowns.
        </Typography>
      </Box>

      <Grid container spacing={3} sx={{ mb: 4 }}>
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
}

