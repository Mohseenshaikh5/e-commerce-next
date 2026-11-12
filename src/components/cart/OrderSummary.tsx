'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Divider,
  Button,
  LinearProgress,
  Card,
  CardContent,
} from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import Link from 'next/link';
import { useCartTotals } from '@/hooks/useCartTotals';
import { formatPrice } from '@/lib/format';
import { siteConfig } from '@/config/site';
import { CouponInput } from './CouponInput';

interface OrderSummaryProps {
  showCouponInput?: boolean;
  actionButton?: React.ReactNode;
}

export function OrderSummary({
  showCouponInput = true,
  actionButton,
}: OrderSummaryProps) {
  const totals = useCartTotals();

  // Free shipping progress
  const progress = Math.min(
    100,
    Math.round(((totals.subtotal - totals.discount) / totals.freeShippingThreshold) * 100)
  );

  return (
    <Card
      sx={{
        borderRadius: 4,
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: '#FFFFFF',
        p: { xs: 2.5, sm: 3 },
      }}
    >
      <Typography
        variant="h4"
        sx={{
          fontFamily: 'var(--font-fraunces), serif',
          fontSize: '1.5rem',
          fontWeight: 600,
          mb: 2.5,
        }}
      >
        Order summary
      </Typography>

      {/* Free Shipping Alert & Progress */}
      {totals.subtotal > 0 && (
        <Box sx={{ mb: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
            <LocalShippingOutlinedIcon sx={{ fontSize: 18, color: 'text.secondary' }} />
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              {totals.hasFreeShipping ? (
                <span style={{ color: '#4C6657', fontWeight: 600 }}>
                  You’ve unlocked free shipping!
                </span>
              ) : (
                <>
                  Add{' '}
                  <strong style={{ color: '#2A1E1E' }}>
                    {formatPrice(totals.amountNeededForFreeShipping)}
                  </strong>{' '}
                  more for free shipping
                </>
              )}
            </Typography>
          </Box>
          <LinearProgress
            variant="determinate"
            value={progress}
            sx={{
              height: 6,
              borderRadius: 3,
              backgroundColor: 'blushSurface',
              '& .MuiLinearProgress-bar': {
                backgroundColor: totals.hasFreeShipping ? 'success.main' : 'primary.main',
                borderRadius: 3,
              },
            }}
          />
        </Box>
      )}

      {/* Coupon input */}
      {showCouponInput && (
        <Box sx={{ mb: 2.5 }}>
          <CouponInput />
        </Box>
      )}

      {/* Cost Breakdown */}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Subtotal ({totals.itemCount} items)
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {formatPrice(totals.subtotal)}
          </Typography>
        </Box>

        {totals.discount > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" sx={{ color: 'success.main' }}>
              Discount {totals.appliedCoupon && `(${totals.appliedCoupon})`}
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
              -{formatPrice(totals.discount)}
            </Typography>
          </Box>
        )}

        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Shipping
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}
          </Typography>
        </Box>

        {totals.codFee > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Cash on delivery fee
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {formatPrice(totals.codFee)}
            </Typography>
          </Box>
        )}
      </Box>

      <Divider sx={{ my: 2.5 }} />

      {/* Grand Total */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', mb: 0.5 }}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Total
        </Typography>
        <Typography
          variant="h4"
          sx={{
            fontFamily: 'var(--font-dm-sans), sans-serif',
            fontWeight: 700,
            fontSize: '1.75rem',
          }}
        >
          {formatPrice(totals.total)}
        </Typography>
      </Box>

      <Typography
        variant="caption"
        sx={{ color: 'text.secondary', display: 'block', mb: 3 }}
      >
        Inclusive of all taxes
      </Typography>

      {/* Action Button */}
      {actionButton ? (
        actionButton
      ) : (
        <Button
          component={Link}
          href="/checkout"
          variant="contained"
          color="primary"
          fullWidth
          size="large"
          disabled={totals.itemCount === 0}
          sx={{
            py: 1.5,
            fontSize: '1rem',
            borderRadius: '999px',
          }}
        >
          Proceed to checkout · {formatPrice(totals.total)}
        </Button>
      )}

      {/* Delivery Estimate */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          mt: 2.5,
          color: 'text.secondary',
        }}
      >
        <LocalShippingOutlinedIcon sx={{ fontSize: 18 }} />
        <Typography variant="caption">
          Estimated delivery: {siteConfig.commerce.estimatedDeliveryDays}
        </Typography>
      </Box>

      <Typography
        variant="caption"
        sx={{
          color: 'text.secondary',
          display: 'block',
          mt: 1.5,
          lineHeight: 1.4,
          fontSize: '0.75rem',
        }}
      >
        By placing your order you agree to our{' '}
        <Link href="/terms" style={{ color: 'inherit', textDecoration: 'underline' }}>
          Terms of use
        </Link>{' '}
        and{' '}
        <Link href="/privacy" style={{ color: 'inherit', textDecoration: 'underline' }}>
          Privacy policy
        </Link>
        .
      </Typography>
    </Card>
  );
}

