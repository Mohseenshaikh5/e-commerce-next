'use client';

import * as React from 'react';
import dynamic from 'next/dynamic';
import { Box, Typography, Grid, LinearProgress } from '@mui/material';
import { DashboardSkeleton, QueryErrorState } from '@/components/common';
import { formatPrice } from '@/lib/format';
import { useGetAdminAnalyticsQuery } from '@/store/api/adminApi';
import { KpiCard } from '../KpiCard';

const SalesChart = dynamic(
  () => import('../SalesChart').then((m) => m.SalesChart),
  { ssr: false }
);
import { AdminReportsViewProps } from './AdminReportsView.types';
import { adminReportsViewStyles as styles } from './AdminReportsView.styles';

export const AdminReportsView: React.FC<AdminReportsViewProps> = () => {
  const { data: analytics, isLoading, isFetching, isError, refetch } =
    useGetAdminAnalyticsQuery('All time');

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

      {isFetching && !isLoading && (
        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} aria-label="Refreshing reports" />
      )}

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError ? (
        <QueryErrorState
          title="Unable to load reports"
          message="We couldn't load analytics reports right now."
          onRetry={refetch}
        />
      ) : (
        <>
          <Grid container spacing={3} sx={styles.grid}>
            <Grid item xs={12} sm={6} md={3}>
              <KpiCard
                title="Total Revenue"
                value={formatPrice(analytics?.totalRevenue7d ?? 0)}
                actionText="View orders"
                actionHref="/admin/orders"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KpiCard
                title="Average Order Value"
                value={formatPrice(analytics?.averageOrderValue ?? 0)}
                actionText="View trend"
                actionHref="/admin/orders"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KpiCard
                title="Total Orders"
                value={String(analytics?.ordersCount ?? 0)}
                actionText="Order list"
                actionHref="/admin/orders"
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KpiCard
                title="Low-Stock Alerts"
                value={String(analytics?.lowStockCount ?? 0)}
                actionText="Check inventory"
                actionHref="/admin/inventory"
              />
            </Grid>
          </Grid>

          <SalesChart data={analytics?.salesLast7Days} />
        </>
      )}
    </Box>
  );
};
