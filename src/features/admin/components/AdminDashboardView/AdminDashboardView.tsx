'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Grid,
  Button,
  Chip,
  Select,
  MenuItem,
  FormControl,
  Card,
  LinearProgress,
} from '@mui/material';
import dynamic from 'next/dynamic';
import AddIcon from '@mui/icons-material/Add';
import Link from 'next/link';
import { formatPrice } from '@/lib/format';
import { DashboardSkeleton, QueryErrorState } from '@/components/common';
import { KpiCard } from '../KpiCard';
import { LowStockList } from '../LowStockList';
import { DataTable } from '../DataTable';
import { ReviewModeration } from '../ReviewModeration';

const SalesChart = dynamic(
  () => import('../SalesChart').then((m) => m.SalesChart),
  { ssr: false }
);
import { AdminDashboardViewProps } from './AdminDashboardView.types';
import { useAdminDashboard } from './useAdminDashboard';
import {
  dashboardWrapperSx,
  topHeaderSx,
  titleSx,
  sampleDataChipSx,
  periodSelectSx,
  addProductBtnSx,
  quickActionsCardSx,
  actionBtnSx,
} from './AdminDashboardView.styles';

export const AdminDashboardView = React.memo(function AdminDashboardView({
  sx,
}: AdminDashboardViewProps) {
  const {
    period,
    setPeriod,
    orders,
    analytics,
    ordersLoading,
    isLoading,
    isFetching,
    isError,
    refetch,
    handleQuickAction,
  } = useAdminDashboard();

  return (
    <Box sx={[dashboardWrapperSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      {/* Top Header Row */}
      <Box sx={topHeaderSx}>
        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5 }}>
          <Typography variant="h3" component="h1" sx={titleSx}>
            Dashboard
          </Typography>

          <Chip label="Live DB" size="small" sx={sampleDataChipSx} />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, width: { xs: '100%', sm: 'auto' } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Period
            </Typography>
            <FormControl size="small">
              <Select
                value={period}
                onChange={(e) => setPeriod(e.target.value)}
                sx={periodSelectSx}
              >
                <MenuItem value="Today">Today</MenuItem>
                <MenuItem value="This week">This week</MenuItem>
                <MenuItem value="This month">This month</MenuItem>
                <MenuItem value="All time">All time</MenuItem>
              </Select>
            </FormControl>
          </Box>

          <Button
            component={Link}
            href="/admin/products/new"
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            sx={addProductBtnSx}
          >
            Add product
          </Button>
        </Box>
      </Box>

      {isFetching && !isLoading && (
        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} aria-label="Refreshing dashboard" />
      )}

      {isLoading ? (
        <DashboardSkeleton />
      ) : isError ? (
        <QueryErrorState
          title="Unable to load dashboard analytics"
          message="We couldn't fetch store analytics right now. Please try again."
          onRetry={refetch}
        />
      ) : (
        <>

      {/* Primary Store KPIs */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Total Products"
            value={String(analytics?.totalProducts ?? 0)}
            actionText="Manage catalogue"
            actionHref="/admin/products"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title={`Total Orders (${period.toLowerCase()})`}
            value={String(analytics?.ordersCount ?? orders.length)}
            actionText="View orders"
            actionHref="/admin/orders"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Total Customers"
            value={String(analytics?.totalCustomers ?? 0)}
            actionText="Customer directory"
            actionHref="/admin/customers"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title={`Total Revenue (${period.toLowerCase()})`}
            value={formatPrice(analytics?.revenue ?? 0)}
            actionText="View report"
            actionHref="/admin/reports"
          />
        </Grid>
      </Grid>

      {/* Fulfillment Alerts Row */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6}>
          <KpiCard
            title="Pending shipments"
            value={String(analytics?.pendingShipments ?? 0)}
            actionText="Ship orders"
            actionHref="/admin/orders?status=Pending"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <KpiCard
            title="Low-stock items"
            value={String(analytics?.lowStockCount ?? 0)}
            actionText="Open inventory"
            actionHref="/admin/inventory"
          />
        </Grid>
      </Grid>

      {/* Row 2: Sales Chart (7 days) + Low Stock Widget */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={7.5}>
          <SalesChart data={analytics?.salesLast7Days} />
        </Grid>
        <Grid item xs={12} lg={4.5}>
          <LowStockList initialItems={analytics?.lowStockItems} />
        </Grid>
      </Grid>

      {/* Row 3: Recent Orders Data Table */}
      <Box sx={{ mb: 4 }}>
        <DataTable orders={orders.slice(0, 5)} isLoading={ordersLoading} />
      </Box>

      {/* Row 4: Quick Actions + Reviews to Approve */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={6}>
          <Card sx={quickActionsCardSx}>
            <Typography
              variant="h5"
              sx={{
                fontFamily: 'var(--font-fraunces), serif',
                fontWeight: 600,
                fontSize: '1.25rem',
                mb: 3,
              }}
            >
              Quick actions
            </Typography>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <Button
                  onClick={() => handleQuickAction('edit-banner')}
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  sx={actionBtnSx}
                >
                  Manage hero banners
                </Button>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Button
                  onClick={() => handleQuickAction('add-product')}
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  sx={actionBtnSx}
                >
                  Add new product
                </Button>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Button
                  onClick={() => handleQuickAction('edit-content')}
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  sx={actionBtnSx}
                >
                  Edit store content
                </Button>
              </Grid>

              <Grid item xs={12} sm={6}>
                <Button
                  onClick={() => handleQuickAction('create-coupon')}
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  sx={actionBtnSx}
                >
                  Create coupon
                </Button>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <ReviewModeration />
        </Grid>
      </Grid>
        </>
      )}
    </Box>
  );
});
