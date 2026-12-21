'use client';

import * as React from 'react';
import {
  Box,
  Container,
  Typography,
  Card,
  Button,
  Divider,
  Grid,
} from '@mui/material';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import Link from 'next/link';
import { OrderDetailSkeleton, QueryErrorState } from '@/components/common';
import { formatPrice } from '@/lib/format';
import { siteConfig } from '@/config/site';
import { OrderSuccessViewProps } from './OrderSuccessView.types';
import { useOrderSuccess } from './useOrderSuccess';
import {
  containerSx,
  heroBoxSx,
  iconCircleSx,
  titleSx,
  descriptionSx,
  orderCardSx,
  actionsBoxSx,
  continueBtnSx,
  ordersBtnSx,
} from './OrderSuccessView.styles';

export const OrderSuccessView = React.memo(function OrderSuccessView({
  orderId: propOrderId,
  sx,
}: OrderSuccessViewProps) {
  const { orderId, order, isLoading, isError, refetch } = useOrderSuccess(propOrderId);

  if (isLoading) {
    return (
      <Container maxWidth="md" sx={[containerSx, ...(Array.isArray(sx) ? sx : [sx])]}>
        <OrderDetailSkeleton />
      </Container>
    );
  }

  if (isError) {
    return (
      <Container maxWidth="md" sx={[containerSx, ...(Array.isArray(sx) ? sx : [sx])]}>
        <QueryErrorState
          title="Unable to load order confirmation"
          message="Your order may still be saved. Please retry loading the confirmation details."
          onRetry={refetch}
          backHref="/orders"
          backLabel="View My Orders"
        />
      </Container>
    );
  }

  return (
    <Container
      maxWidth="md"
      sx={[containerSx, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      <Box sx={heroBoxSx}>
        <Box sx={iconCircleSx}>
          <CheckCircleOutlineIcon sx={{ fontSize: 44 }} />
        </Box>

        <Typography variant="h3" sx={titleSx}>
          Thank you for your order!
        </Typography>

        <Typography variant="body1" sx={descriptionSx}>
          Your order <strong>{orderId}</strong> has been confirmed and is being
          lovingly packed by our warehouse team.
        </Typography>
      </Box>

      {/* Order Summary Card */}
      <Card sx={orderCardSx}>
        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={4}>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', fontWeight: 700 }}
            >
              ORDER ID
            </Typography>
            <Typography
              variant="body1"
              sx={{ fontWeight: 600, color: 'text.primary' }}
            >
              {orderId}
            </Typography>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', fontWeight: 700 }}
            >
              ESTIMATED DELIVERY
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 0.75,
                mt: 0.25,
              }}
            >
              <LocalShippingOutlinedIcon
                sx={{ fontSize: 18, color: 'primary.main' }}
              />
              <Typography variant="body2" sx={{ fontWeight: 600 }}>
                {siteConfig.commerce.estimatedDeliveryDays}
              </Typography>
            </Box>
          </Grid>

          <Grid item xs={12} sm={4}>
            <Typography
              variant="caption"
              sx={{ color: 'text.secondary', fontWeight: 700 }}
            >
              PAYMENT METHOD
            </Typography>
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {order?.paymentMethodDisplay || 'UPI'}
            </Typography>
          </Grid>
        </Grid>

        <Divider sx={{ my: 3 }} />

        {/* Customer Address Details */}
        {order?.shippingAddress && (
          <Box sx={{ mb: 3 }}>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontWeight: 700,
                mb: 1,
                display: 'block',
              }}
            >
              DELIVERING TO
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {order.shippingAddress.fullName}
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {order.shippingAddress.addressLine1}
              {order.shippingAddress.addressLine2 &&
                `, ${order.shippingAddress.addressLine2}`}
              <br />
              {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
              {order.shippingAddress.pincode}
            </Typography>
          </Box>
        )}

        <Divider sx={{ my: 3 }} />

        {/* Items Summary */}
        <Box sx={{ mb: 2 }}>
          <Typography
            variant="caption"
            sx={{
              color: 'text.secondary',
              fontWeight: 700,
              mb: 1.5,
              display: 'block',
            }}
          >
            ITEMS
          </Typography>

          {order?.items ? (
            order.items.map((it) => (
              <Box
                key={it.id}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  py: 1,
                  borderBottom: '1px solid',
                  borderColor: 'divider',
                  '&:last-child': { borderBottom: 0 },
                }}
              >
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {it.name}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: 'text.secondary' }}
                  >
                    Qty: {it.quantity} {it.shade && `· Shade: ${it.shade.name}`}
                  </Typography>
                </Box>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {formatPrice(it.price * it.quantity)}
                </Typography>
              </Box>
            ))
          ) : (
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Standard beauty package items
            </Typography>
          )}
        </Box>

        {order?.total && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              pt: 2,
              borderTop: '2px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
              Total Paid
            </Typography>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {formatPrice(order.total)}
            </Typography>
          </Box>
        )}
      </Card>

      {/* Action Buttons */}
      <Box sx={actionsBoxSx}>
        <Button
          component={Link}
          href="/shop"
          variant="contained"
          color="primary"
          sx={continueBtnSx}
        >
          Continue shopping
        </Button>

        <Button
          component={Link}
          href="/orders"
          variant="outlined"
          color="secondary"
          sx={ordersBtnSx}
        >
          View your orders
        </Button>
      </Box>
    </Container>
  );
});

