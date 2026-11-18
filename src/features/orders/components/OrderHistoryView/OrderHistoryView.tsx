'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Button,
  Divider,
} from '@mui/material';
import Link from 'next/link';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { StatusChip } from '@/components/admin/StatusChip';
import { formatPrice, formatDate } from '@/lib/format';
import { OrderHistoryViewProps } from './OrderHistoryView.types';
import { useOrderHistory } from './useOrderHistory';
import {
  headerBoxSx,
  titleSx,
  descriptionSx,
  ordersListSx,
  orderCardSx,
  orderHeaderSx,
  orderActionsSx,
  detailsBtnSx,
} from './OrderHistoryView.styles';

export const OrderHistoryView = React.memo(function OrderHistoryView({
  sx,
}: OrderHistoryViewProps) {
  const { orders } = useOrderHistory();

  return (
    <PageContainer sx={sx}>
      <Breadcrumbs
        items={[
          { label: 'My Account', href: '/account' },
          { label: 'Orders' },
        ]}
      />

      <Box sx={headerBoxSx}>
        <Typography variant="h3" component="h1" sx={titleSx}>
          My Orders
        </Typography>
        <Typography variant="body1" sx={descriptionSx}>
          Track recent purchases and view order invoices.
        </Typography>
      </Box>

      <Box sx={ordersListSx}>
        {orders.map((order) => (
          <Card key={order.id} sx={orderCardSx}>
            <Box sx={orderHeaderSx}>
              <Box>
                <Typography
                  variant="h6"
                  sx={{ fontWeight: 700, display: 'inline', mr: 2 }}
                >
                  {order.id}
                </Typography>
                <StatusChip status={order.status} />
                <Typography
                  variant="caption"
                  sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}
                >
                  Placed on {formatDate(order.createdAt)} · {order.itemCount} items
                </Typography>
              </Box>

              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {formatPrice(order.total)}
              </Typography>
            </Box>

            <Divider sx={{ my: 2 }} />

            {/* Items snippet */}
            <Box sx={{ mb: 2 }}>
              {order.items.map((it) => (
                <Typography
                  key={it.id}
                  variant="body2"
                  sx={{ color: 'text.secondary', py: 0.25 }}
                >
                  • {it.quantity}x {it.name} {it.shade && `(${it.shade.name})`} –{' '}
                  {formatPrice(it.price * it.quantity)}
                </Typography>
              ))}
            </Box>

            <Box sx={orderActionsSx}>
              <Button
                component={Link}
                href={`/account/orders/${encodeURIComponent(order.id)}`}
                variant="outlined"
                color="secondary"
                size="small"
                sx={detailsBtnSx}
              >
                Order details & tracking
              </Button>
            </Box>
          </Card>
        ))}
      </Box>
    </PageContainer>
  );
});

