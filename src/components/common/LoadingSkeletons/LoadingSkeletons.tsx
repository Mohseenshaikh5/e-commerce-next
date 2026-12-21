'use client';

import * as React from 'react';
import { Box, Card, Grid, Skeleton, Stack } from '@mui/material';
import {
  OrderListSkeletonProps,
  ProductGridSkeletonProps,
  TableSkeletonProps,
} from './LoadingSkeletons.types';
import {
  cardBodySkeletonSx,
  cardMediaSkeletonSx,
  cardSkeletonSx,
  orderCardSkeletonSx,
  profileCardSkeletonSx,
} from './LoadingSkeletons.styles';

export const ProductGridSkeleton: React.FC<ProductGridSkeletonProps> = ({
  count = 8,
  columns = { xs: 6, sm: 6, md: 4, lg: 3 },
}) => {
  return (
    <Grid
      container
      spacing={{ xs: 1.5, sm: 2.5, md: 3 }}
      role="status"
      aria-label="Loading products"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <Grid
          item
          key={idx}
          xs={columns.xs ?? 6}
          sm={columns.sm ?? 6}
          md={columns.md ?? 4}
          lg={columns.lg ?? 3}
        >
          <Card sx={cardSkeletonSx}>
            <Skeleton variant="rectangular" animation="wave" sx={cardMediaSkeletonSx} />
            <Box sx={cardBodySkeletonSx}>
              <Skeleton variant="text" animation="wave" width="82%" height={22} />
              <Skeleton variant="text" animation="wave" width="55%" height={18} />
              <Skeleton variant="text" animation="wave" width="40%" height={24} />
              <Skeleton
                variant="rounded"
                animation="wave"
                height={40}
                sx={{ borderRadius: '999px', mt: 0.5 }}
              />
            </Box>
          </Card>
        </Grid>
      ))}
    </Grid>
  );
};

export const ProductDetailSkeleton: React.FC = () => {
  return (
    <Box role="status" aria-label="Loading product details">
      <Skeleton variant="text" width={220} height={22} sx={{ mb: 3 }} />
      <Grid container spacing={{ xs: 3, md: 6, lg: 8 }}>
        <Grid item xs={12} md={6}>
          <Skeleton
            variant="rounded"
            animation="wave"
            sx={{ width: '100%', aspectRatio: '1 / 1', borderRadius: 4 }}
          />
          <Stack direction="row" spacing={1.5} sx={{ mt: 2 }}>
            {[0, 1, 2].map((i) => (
              <Skeleton
                key={i}
                variant="rounded"
                width={72}
                height={72}
                sx={{ borderRadius: 3 }}
              />
            ))}
          </Stack>
        </Grid>
        <Grid item xs={12} md={6}>
          <Skeleton variant="text" width="35%" height={20} sx={{ mb: 1 }} />
          <Skeleton variant="text" width="85%" height={44} sx={{ mb: 1.5 }} />
          <Skeleton variant="text" width="45%" height={24} sx={{ mb: 2.5 }} />
          <Skeleton variant="text" width="30%" height={36} sx={{ mb: 2 }} />
          <Skeleton variant="text" width="100%" height={20} />
          <Skeleton variant="text" width="92%" height={20} />
          <Skeleton variant="text" width="75%" height={20} sx={{ mb: 3 }} />
          <Stack direction="row" spacing={1.5} sx={{ mb: 3 }}>
            {[0, 1, 2, 3].map((i) => (
              <Skeleton key={i} variant="circular" width={44} height={44} />
            ))}
          </Stack>
          <Skeleton
            variant="rounded"
            height={48}
            sx={{ borderRadius: '999px', mb: 2 }}
          />
          <Skeleton
            variant="rounded"
            height={48}
            sx={{ borderRadius: '999px' }}
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export const OrderListSkeleton: React.FC<OrderListSkeletonProps> = ({ count = 3 }) => {
  return (
    <Stack spacing={2.5} role="status" aria-label="Loading orders">
      {Array.from({ length: count }).map((_, idx) => (
        <Card key={idx} sx={orderCardSkeletonSx}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
            <Box sx={{ width: '60%' }}>
              <Skeleton variant="text" width={140} height={28} />
              <Skeleton variant="text" width={200} height={18} />
            </Box>
            <Skeleton variant="text" width={80} height={28} />
          </Box>
          <Skeleton variant="text" width="75%" height={20} />
          <Skeleton variant="text" width="55%" height={20} sx={{ mb: 2 }} />
          <Skeleton
            variant="rounded"
            width={160}
            height={36}
            sx={{ borderRadius: '999px' }}
          />
        </Card>
      ))}
    </Stack>
  );
};

export const OrderDetailSkeleton: React.FC = () => {
  return (
    <Grid container spacing={4} role="status" aria-label="Loading order details">
      <Grid item xs={12} md={8}>
        <Card sx={orderCardSkeletonSx}>
          <Skeleton variant="text" width={180} height={28} sx={{ mb: 2 }} />
          {[0, 1].map((i) => (
            <Box
              key={i}
              sx={{ display: 'flex', justifyContent: 'space-between', py: 1.5 }}
            >
              <Box sx={{ width: '65%' }}>
                <Skeleton variant="text" width="70%" height={22} />
                <Skeleton variant="text" width="40%" height={18} />
              </Box>
              <Skeleton variant="text" width={60} height={22} />
            </Box>
          ))}
        </Card>
      </Grid>
      <Grid item xs={12} md={4}>
        <Card sx={orderCardSkeletonSx}>
          <Skeleton variant="text" width={140} height={26} sx={{ mb: 1.5 }} />
          <Skeleton variant="text" width="80%" height={20} />
          <Skeleton variant="text" width="90%" height={20} />
          <Skeleton variant="text" width="60%" height={20} sx={{ mb: 3 }} />
          <Skeleton variant="text" width="100%" height={32} />
        </Card>
      </Grid>
    </Grid>
  );
};

export const TableSkeleton: React.FC<TableSkeletonProps> = ({
  rows = 5,
  columns = 5,
}) => {
  return (
    <Box role="status" aria-label="Loading data table">
      <Stack spacing={1.5}>
        {Array.from({ length: rows }).map((_, rowIdx) => (
          <Box
            key={rowIdx}
            sx={{
              display: 'grid',
              gridTemplateColumns: `repeat(${Math.min(columns, 5)}, minmax(0, 1fr))`,
              gap: 2,
              py: 1.5,
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            {Array.from({ length: Math.min(columns, 5) }).map((__, colIdx) => (
              <Skeleton key={colIdx} variant="text" height={24} />
            ))}
          </Box>
        ))}
      </Stack>
    </Box>
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <Box role="status" aria-label="Loading dashboard">
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        {[0, 1, 2, 3].map((i) => (
          <Grid item xs={6} sm={6} lg={3} key={i}>
            <Card sx={profileCardSkeletonSx}>
              <Skeleton variant="text" width="65%" height={20} />
              <Skeleton variant="text" width="50%" height={40} sx={{ my: 1 }} />
              <Skeleton variant="text" width="40%" height={18} />
            </Card>
          </Grid>
        ))}
      </Grid>
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} lg={7.5}>
          <Card sx={profileCardSkeletonSx}>
            <Skeleton variant="text" width={180} height={28} sx={{ mb: 2 }} />
            <Skeleton variant="rounded" height={200} />
          </Card>
        </Grid>
        <Grid item xs={12} lg={4.5}>
          <Card sx={profileCardSkeletonSx}>
            <Skeleton variant="text" width={140} height={28} sx={{ mb: 2 }} />
            <TableSkeleton rows={4} columns={3} />
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export const ProfileSkeleton: React.FC = () => {
  return (
    <Grid container spacing={3} role="status" aria-label="Loading profile">
      <Grid item xs={12} md={6}>
        <Card sx={profileCardSkeletonSx}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
            <Skeleton variant="circular" width={56} height={56} />
            <Box sx={{ flexGrow: 1 }}>
              <Skeleton variant="text" width="55%" height={26} />
              <Skeleton variant="text" width="70%" height={18} />
            </Box>
          </Box>
          <Skeleton variant="text" width="45%" height={20} sx={{ mb: 1 }} />
          <Skeleton variant="text" width="60%" height={20} sx={{ mb: 3 }} />
          <Skeleton variant="rounded" width={140} height={40} sx={{ borderRadius: '999px' }} />
        </Card>
      </Grid>
      <Grid item xs={12} md={6}>
        <Card sx={profileCardSkeletonSx}>
          <Skeleton variant="text" width="50%" height={26} sx={{ mb: 2 }} />
          <Skeleton variant="text" width="85%" height={20} />
          <Skeleton variant="text" width="75%" height={20} />
          <Skeleton variant="text" width="60%" height={20} />
        </Card>
      </Grid>
    </Grid>
  );
};
