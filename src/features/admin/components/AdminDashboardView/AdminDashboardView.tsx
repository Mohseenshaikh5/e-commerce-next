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
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import Link from 'next/link';
import { KpiCard } from '../KpiCard';
import { SalesChart } from '../SalesChart';
import { LowStockList } from '../LowStockList';
import { DataTable } from '../DataTable';
import { ReviewModeration } from '../ReviewModeration';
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
  const { period, setPeriod, orders, handleQuickAction } = useAdminDashboard();

  return (
    <Box sx={[dashboardWrapperSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      {/* Top Header Row */}
      <Box sx={topHeaderSx}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="h3" component="h1" sx={titleSx}>
            Dashboard
          </Typography>

          <Chip label="Sample data" size="small" sx={sampleDataChipSx} />
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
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

      {/* 4 KPI Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Orders today"
            value="24"
            actionText="View orders"
            actionHref="/admin/orders"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Revenue today"
            value="₹18,450"
            actionText="View report"
            actionHref="/admin/reports"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Pending shipments"
            value="9"
            actionText="Ship orders"
            actionHref="/admin/orders?status=Pending"
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <KpiCard
            title="Low-stock items"
            value="4"
            actionText="Open inventory"
            actionHref="/admin/inventory"
          />
        </Grid>
      </Grid>

      {/* Row 2: Sales Chart (7 days) + Low Stock Widget */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={7.5}>
          <SalesChart />
        </Grid>
        <Grid item xs={12} lg={4.5}>
          <LowStockList />
        </Grid>
      </Grid>

      {/* Row 3: Recent Orders Data Table */}
      <Box sx={{ mb: 4 }}>
        <DataTable orders={orders.slice(0, 5)} />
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
              <Grid item xs={6}>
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

              <Grid item xs={6}>
                <Button
                  onClick={() => handleQuickAction('edit-banner')}
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  sx={actionBtnSx}
                >
                  Edit homepage banner
                </Button>
              </Grid>

              <Grid item xs={6}>
                <Button
                  onClick={() => handleQuickAction('bulk-upload')}
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  sx={actionBtnSx}
                >
                  Bulk upload products
                </Button>
              </Grid>

              <Grid item xs={6}>
                <Button
                  onClick={() => handleQuickAction('shipping-labels')}
                  variant="outlined"
                  color="secondary"
                  fullWidth
                  sx={actionBtnSx}
                >
                  Print shipping labels
                </Button>
              </Grid>
            </Grid>
          </Card>
        </Grid>

        <Grid item xs={12} lg={6}>
          <ReviewModeration />
        </Grid>
      </Grid>
    </Box>
  );
});
