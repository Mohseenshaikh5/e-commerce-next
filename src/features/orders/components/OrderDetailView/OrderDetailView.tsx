'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Grid,
  Divider,
} from '@mui/material';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { StatusChip } from '@/components/admin/StatusChip';
import { formatPrice, formatDate } from '@/lib/format';
import { OrderDetailViewProps } from './OrderDetailView.types';
import { useOrderDetail } from './useOrderDetail';
import {
  headerBoxSx,
  titleSx,
  dateSx,
  itemsCardSx,
  itemRowSx,
  sidebarCardSx,
  totalRowSx,
} from './OrderDetailView.styles';

export const OrderDetailView = React.memo(function OrderDetailView({
  orderId: propOrderId,
  sx,
}: OrderDetailViewProps) {
  const { orderId, order } = useOrderDetail(propOrderId);

  return (
    <PageContainer sx={sx}>
      <Breadcrumbs
        items={[
          { label: 'My Account', href: '/account' },
          { label: 'Orders', href: '/account/orders' },
          { label: orderId },
        ]}
      />

      <Box sx={headerBoxSx}>
        <Box>
          <Typography variant="h3" component="h1" sx={titleSx}>
            Order {orderId}
          </Typography>
          {order && (
            <Typography variant="body2" sx={dateSx}>
              Placed on {formatDate(order.createdAt)}
            </Typography>
          )}
        </Box>

        {order && <StatusChip status={order.status} />}
      </Box>

      {order ? (
        <Grid container spacing={4}>
          <Grid item xs={12} md={8}>
            <Card sx={itemsCardSx}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Items in this package
              </Typography>

              {order.items.map((it) => (
                <Box key={it.id} sx={itemRowSx}>
                  <Box>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {it.name}
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ color: 'text.secondary' }}
                    >
                      Quantity: {it.quantity}{' '}
                      {it.shade && `· Shade: ${it.shade.name}`}
                    </Typography>
                  </Box>
                  <Typography variant="body1" sx={{ fontWeight: 600 }}>
                    {formatPrice(it.price * it.quantity)}
                  </Typography>
                </Box>
              ))}
            </Card>
          </Grid>

          <Grid item xs={12} md={4}>
            <Card sx={sidebarCardSx}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Delivery Address
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {order.shippingAddress.fullName}
              </Typography>
              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', mb: 2 }}
              >
                {order.shippingAddress.addressLine1}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
                {order.shippingAddress.pincode}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontWeight: 700 }}
              >
                PAYMENT METHOD
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
                {order.paymentMethodDisplay}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  mb: 1,
                }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Subtotal
                </Typography>
                <Typography variant="body2">
                  {formatPrice(order.subtotal)}
                </Typography>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  mb: 1,
                }}
              >
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Shipping
                </Typography>
                <Typography variant="body2">
                  {order.shippingFee === 0
                    ? 'Free'
                    : formatPrice(order.shippingFee)}
                </Typography>
              </Box>

              <Box sx={totalRowSx}>
                <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                  Total
                </Typography>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {formatPrice(order.total)}
                </Typography>
              </Box>
            </Card>
          </Grid>
        </Grid>
      ) : (
        <Typography variant="body1">Loading order details...</Typography>
      )}
    </PageContainer>
  );
});

