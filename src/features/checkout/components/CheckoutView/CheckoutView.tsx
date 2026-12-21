'use client';

import * as React from 'react';
import {
  Box,
  Container,
  Grid,
  Typography,
  Button,
  Card,
  CircularProgress,
} from '@mui/material';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import Link from 'next/link';
import { formatPrice } from '@/lib/format';
import { siteConfig } from '@/config/site';
import { CartItemRow, OrderSummary } from '@/features/cart';
import { EmptyState } from '@/components/common/EmptyState';
import { OrderDetailSkeleton } from '@/components/common/LoadingSkeletons';
import { ContactForm } from '../ContactForm';
import { AddressForm } from '../AddressForm';
import { PaymentMethodSelector } from '../PaymentMethodSelector';
import { CheckoutViewProps } from './CheckoutView.types';
import { useCheckout } from '../../hooks/useCheckout';
import {
  checkoutWrapperSx,
  headerBarSx,
  headerFlexSx,
  brandTitleSx,
  secureBadgeSx,
  continueLinkStyles,
  pageTitleSx,
  placeholderSx,
  bagCardSx,
  bagHeaderSx,
  bagNumberSx,
  bagTitleSx,
  summaryStickySx,
  submitButtonSx,
} from './CheckoutView.styles';

export const CheckoutView = React.memo(function CheckoutView({
  sx,
}: CheckoutViewProps) {
  const {
    control,
    handleSubmit,
    errors,
    onSubmit,
    items,
    totals,
    selectedPaymentMethod,
    isLoading,
    isVerifyingPayment,
    mounted,
    handleUpdateQuantity,
    handleRemoveItem,
  } = useCheckout();

  return (
    <Box sx={[checkoutWrapperSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      {/* Checkout Minimal Header */}
      <Box sx={headerBarSx}>
        <Container maxWidth="lg">
          <Box sx={headerFlexSx}>
            <Link href="/" style={{ textDecoration: 'none', color: 'inherit' }}>
              <Typography variant="h4" sx={brandTitleSx}>
                {siteConfig.name}
              </Typography>
            </Link>

            <Box sx={secureBadgeSx}>
              <LockOutlinedIcon sx={{ fontSize: { xs: 16, sm: 18 }, color: 'success.main' }} />
              <Typography
                variant="body2"
                sx={{ fontWeight: 500, fontSize: { xs: '0.75rem', sm: '0.875rem' } }}
              >
                Secure checkout
              </Typography>
            </Box>

            <Link href="/shop" style={continueLinkStyles}>
              Shop
            </Link>
          </Box>
        </Container>
      </Box>

      {/* Main Checkout Container */}
      <Container maxWidth="lg" sx={{ pt: { xs: 2.5, sm: 4 } }}>
        <Typography variant="h3" component="h1" sx={pageTitleSx}>
          Checkout
        </Typography>

        {!mounted ? (
          <OrderDetailSkeleton />
        ) : items.length > 0 ? (
          <Box component="form" onSubmit={handleSubmit(onSubmit)}>
            <Grid container spacing={{ xs: 4, lg: 5 }} alignItems="flex-start">
              {/* Left Column: 4 Checkout Steps */}
              <Grid item xs={12} lg={7.5}>
                {/* Step 1: Your Bag */}
                <Card sx={bagCardSx}>
                  <Box sx={bagHeaderSx}>
                    <Box
                      sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}
                    >
                      <Box sx={bagNumberSx}>1</Box>
                      <Typography variant="h5" sx={bagTitleSx}>
                        Your bag
                      </Typography>
                    </Box>

                    <Typography
                      variant="body2"
                      sx={{ color: 'text.secondary' }}
                    >
                      {totals.itemCount} items
                    </Typography>
                  </Box>

                  {/* Items List */}
                  <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                    {items.map((item) => (
                      <CartItemRow
                        key={item.id}
                        item={item}
                        onUpdateQuantity={handleUpdateQuantity}
                        onRemove={handleRemoveItem}
                      />
                    ))}
                  </Box>
                </Card>

                {/* Step 2: Contact Form */}
                <ContactForm control={control} errors={errors} />

                {/* Step 3: Address Form */}
                <AddressForm control={control} errors={errors} />

                {/* Step 4: Payment Selector */}
                <PaymentMethodSelector control={control} />
              </Grid>

              {/* Right Column: Order Summary */}
              <Grid item xs={12} lg={4.5} sx={summaryStickySx}>
                <OrderSummary
                  actionButton={
                    <Button
                      type="submit"
                      variant="contained"
                      color="primary"
                      fullWidth
                      size="large"
                      disabled={isLoading}
                      sx={submitButtonSx}
                    >
                      {isLoading ? (
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                          <CircularProgress size={20} color="inherit" />
                          <span>
                            {isVerifyingPayment
                              ? 'Verifying UPI payment...'
                              : selectedPaymentMethod === 'upi'
                                ? 'Opening UPI / QR...'
                                : 'Placing order...'}
                          </span>
                        </Box>
                      ) : selectedPaymentMethod === 'upi' ? (
                        `Pay via UPI / QR · ${formatPrice(totals.total)}`
                      ) : (
                        `Place COD order · ${formatPrice(totals.total)}`
                      )}
                    </Button>
                  }
                />
              </Grid>
            </Grid>
          </Box>
        ) : (
          <EmptyState
            title="Your bag is empty"
            description="You cannot checkout with an empty bag. Browse our store and add some beauty essentials!"
            icon={<ShoppingBagOutlinedIcon sx={{ fontSize: 36 }} />}
            actionText="Browse beauty essentials"
            actionHref="/shop"
          />
        )}
      </Container>
    </Box>
  );
});

