'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Grid,
  Button,
  Divider,
} from '@mui/material';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { StatusChip } from '@/components/admin/StatusChip';
import { useGetOrderByIdQuery } from '@/store/api/ordersApi';
import { formatPrice, formatDate } from '@/lib/format';

export default function OrderTrackingPage() {
  const params = useParams();
  const rawId = Array.isArray(params.id) ? params.id[0] : params.id;
  const orderId = decodeURIComponent(rawId || '');

  const { data: order, isLoading } = useGetOrderByIdQuery(orderId);

  return (
    <PageContainer>
      <Breadcrumbs
        items={[
          { label: 'My Account', href: '/account' },
          { label: 'Orders', href: '/account/orders' },
          { label: orderId },
        ]}
      />

      <Box sx={{ mb: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontSize: { xs: '1.75rem', sm: '2.25rem' },
              fontWeight: 500,
              mb: 0.5,
            }}
          >
            Order {orderId}
          </Typography>
          {order && (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Placed on {formatDate(order.createdAt)}
            </Typography>
          )}
        </Box>

        {order && <StatusChip status={order.status} />}
      </Box>

      {order ? (
        <Grid container spacing={4}>
          <Grid item xs={12} md={8}>
            <Card
              sx={{
                borderRadius: 4,
                border: '1px solid',
                borderColor: 'divider',
                p: { xs: 2.5, sm: 3.5 },
                backgroundColor: '#FFFFFF',
                mb: 3,
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Items in this package
              </Typography>

              {order.items.map((it) => (
                <Box
                  key={it.id}
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    py: 1.5,
                    borderBottom: '1px solid',
                    borderColor: 'divider',
                    '&:last-child': { borderBottom: 0 },
                  }}
                >
                  <Box>
                    <Typography variant="body1" sx={{ fontWeight: 600 }}>
                      {it.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      Quantity: {it.quantity} {it.shade && `· Shade: ${it.shade.name}`}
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
            <Card
              sx={{
                borderRadius: 4,
                border: '1px solid',
                borderColor: 'divider',
                p: 3,
                backgroundColor: '#FFFFFF',
              }}
            >
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                Delivery Address
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {order.shippingAddress.fullName}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary', mb: 2 }}>
                {order.shippingAddress.addressLine1}
                <br />
                {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
                {order.shippingAddress.pincode}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700 }}>
                PAYMENT METHOD
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, mb: 2 }}>
                {order.paymentMethodDisplay}
              </Typography>

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Subtotal
                </Typography>
                <Typography variant="body2">{formatPrice(order.subtotal)}</Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Shipping
                </Typography>
                <Typography variant="body2">
                  {order.shippingFee === 0 ? 'Free' : formatPrice(order.shippingFee)}
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', justifyContent: 'space-between', pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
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
}

