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
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { StatusChip } from '@/components/admin/StatusChip';
import { useGetOrdersQuery } from '@/store/api/ordersApi';
import { formatPrice, formatDate } from '@/lib/format';

export default function CustomerOrdersPage() {
  const { data: orders = [] } = useGetOrdersQuery();

  return (
    <PageContainer>
      <Breadcrumbs
        items={[
          { label: 'My Account', href: '/account' },
          { label: 'Orders' },
        ]}
      />

      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: { xs: '2rem', sm: '2.5rem' },
            fontWeight: 500,
            mb: 1,
          }}
        >
          My Orders
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          Track recent purchases and view order invoices.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {orders.map((order) => (
          <Card
            key={order.id}
            sx={{
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'divider',
              p: { xs: 2.5, sm: 3.5 },
              backgroundColor: '#FFFFFF',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: { xs: 'column', sm: 'row' },
                justifyContent: 'space-between',
                alignItems: { xs: 'flex-start', sm: 'center' },
                gap: 1.5,
                mb: 2,
              }}
            >
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, display: 'inline', mr: 2 }}>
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
                <Typography key={it.id} variant="body2" sx={{ color: 'text.secondary', py: 0.25 }}>
                  • {it.quantity}x {it.name} {it.shade && `(${it.shade.name})`} –{' '}
                  {formatPrice(it.price * it.quantity)}
                </Typography>
              ))}
            </Box>

            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1.5 }}>
              <Button
                component={Link}
                href={`/account/orders/${encodeURIComponent(order.id)}`}
                variant="outlined"
                color="secondary"
                size="small"
                sx={{ borderRadius: '999px', px: 2.5 }}
              >
                Order details & tracking
              </Button>
            </Box>
          </Card>
        ))}
      </Box>
    </PageContainer>
  );
}

