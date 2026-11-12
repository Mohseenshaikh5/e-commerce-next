'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Grid,
  Button,
  Divider,
  Avatar,
} from '@mui/material';
import Link from 'next/link';
import { PageContainer } from '@/components/common/PageContainer';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { useAppSelector, useAppDispatch } from '@/store/hooks';
import {
  selectAuthUser,
  selectIsAdmin,
  toggleAdminRole,
} from '@/features/auth/authSlice';
import { formatPrice } from '@/lib/format';

export default function AccountPage() {
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectAuthUser);
  const isAdmin = useAppSelector(selectIsAdmin);

  return (
    <PageContainer>
      <Breadcrumbs items={[{ label: 'My Account' }]} />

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
          My Account
        </Typography>
        <Typography variant="body1" sx={{ color: 'text.secondary' }}>
          Manage your personal details, delivery addresses, and orders.
        </Typography>
      </Box>

      <Grid container spacing={4}>
        {/* Personal Details Card */}
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              p: 3.5,
              backgroundColor: '#FFFFFF',
              height: '100%',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
              <Avatar
                sx={{
                  width: 56,
                  height: 56,
                  backgroundColor: 'primary.main',
                  fontSize: '1.25rem',
                  fontWeight: 600,
                }}
              >
                {user?.name?.[0] || 'A'}
              </Avatar>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {user?.name || 'Aisha Kapoor'}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {user?.email || 'aisha.kapoor@example.com'}
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 2 }} />

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  PHONE NUMBER
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500 }}>
                  {user?.phone || '+91 98765 43210'}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  ACCOUNT ROLE
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 500, textTransform: 'capitalize' }}>
                  {user?.role || 'Customer'}
                </Typography>
              </Box>
            </Box>

            <Divider sx={{ my: 2.5 }} />

            <Box sx={{ display: 'flex', gap: 2 }}>
              <Button
                component={Link}
                href="/account/orders"
                variant="outlined"
                color="secondary"
                size="small"
                sx={{ borderRadius: '999px', px: 2.5 }}
              >
                View orders
              </Button>

              <Button
                onClick={() => dispatch(toggleAdminRole())}
                variant="text"
                size="small"
                sx={{ color: 'primary.main', fontSize: '0.8125rem' }}
              >
                Toggle Admin Role ({isAdmin ? 'Admin' : 'Customer'})
              </Button>
            </Box>
          </Card>
        </Grid>

        {/* Saved Addresses Card */}
        <Grid item xs={12} md={6}>
          <Card
            sx={{
              borderRadius: 4,
              border: '1px solid',
              borderColor: 'divider',
              p: 3.5,
              backgroundColor: '#FFFFFF',
              height: '100%',
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontFamily: 'var(--font-fraunces), serif',
                fontWeight: 600,
                mb: 2.5,
              }}
            >
              Default Delivery Address
            </Typography>

            {user?.savedAddresses?.[0] ? (
              <Box>
                <Typography variant="body1" sx={{ fontWeight: 600, mb: 0.5 }}>
                  {user.savedAddresses[0].fullName}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6 }}>
                  {user.savedAddresses[0].addressLine1}
                  <br />
                  {user.savedAddresses[0].city}, {user.savedAddresses[0].state} –{' '}
                  {user.savedAddresses[0].pincode}
                </Typography>
              </Box>
            ) : (
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                No addresses saved yet.
              </Typography>
            )}

            <Divider sx={{ my: 3 }} />

            <Button
              component={Link}
              href="/checkout"
              variant="outlined"
              color="secondary"
              size="small"
              sx={{ borderRadius: '999px', px: 2.5 }}
            >
              Manage in checkout
            </Button>
          </Card>
        </Grid>
      </Grid>
    </PageContainer>
  );
}

