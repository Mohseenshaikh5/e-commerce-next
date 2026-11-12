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
import { useRouter } from 'next/navigation';
import { KpiCard } from '@/components/admin/KpiCard';
import { SalesChart } from '@/components/admin/SalesChart';
import { LowStockList } from '@/components/admin/LowStockList';
import { DataTable } from '@/components/admin/DataTable';
import { ReviewModeration } from '@/components/admin/ReviewModeration';
import { useGetOrdersQuery } from '@/store/api/ordersApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export default function AdminDashboardPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [period, setPeriod] = React.useState('Today');
  const { data: orders = [] } = useGetOrdersQuery();

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'create-coupon':
        router.push('/admin/coupons');
        break;
      case 'edit-banner':
        router.push('/admin/content');
        break;
      case 'bulk-upload':
        dispatch(
          showNotification({
            message: 'Bulk CSV uploader opened. Select product catalogue file.',
            severity: 'info',
          })
        );
        break;
      case 'shipping-labels':
        dispatch(
          showNotification({
            message: 'Generating thermal shipping labels for 9 pending packages...',
            severity: 'success',
          })
        );
        break;
    }
  };

  return (
    <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
      {/* Top Header Row */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 4,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontWeight: 500,
              fontSize: { xs: '2rem', sm: '2.5rem' },
            }}
          >
            Dashboard
          </Typography>

          <Chip
            label="Sample data"
            size="small"
            sx={{
              backgroundColor: '#F3E1DC',
              color: '#2A1E1E',
              fontWeight: 600,
              borderRadius: '999px',
            }}
          />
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
                sx={{
                  borderRadius: '999px',
                  backgroundColor: '#FFFFFF',
                  fontSize: '0.875rem',
                  minWidth: 120,
                }}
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
            sx={{
              borderRadius: '999px',
              px: 3,
              py: 1,
              fontWeight: 600,
            }}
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
          <Card
            sx={{
              borderRadius: '24px',
              border: '1px solid',
              borderColor: 'divider',
              backgroundColor: '#FFFFFF',
              p: { xs: 2.5, sm: 3.5 },
              height: '100%',
            }}
          >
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
                  sx={{
                    borderRadius: '999px',
                    borderColor: 'divider',
                    py: 1.25,
                    fontSize: '0.875rem',
                  }}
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
                  sx={{
                    borderRadius: '999px',
                    borderColor: 'divider',
                    py: 1.25,
                    fontSize: '0.875rem',
                  }}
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
                  sx={{
                    borderRadius: '999px',
                    borderColor: 'divider',
                    py: 1.25,
                    fontSize: '0.875rem',
                  }}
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
                  sx={{
                    borderRadius: '999px',
                    borderColor: 'divider',
                    py: 1.25,
                    fontSize: '0.875rem',
                  }}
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
}

