'use client';

import * as React from 'react';
import { Box, Typography, Divider, Button, Card } from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import Link from 'next/link';
import { formatPrice } from '@/lib/format';
import { siteConfig } from '@/config/site';
import { CouponInput } from '../CouponInput';
import { FreeShippingBar } from '../FreeShippingBar';
import { OrderSummaryProps } from './OrderSummary.types';
import { useOrderSummary } from './useOrderSummary';
import {
  summaryCardSx,
  titleSx,
  couponWrapperSx,
  breakdownListSx,
  rowBetweenSx,
  dividerSx,
  totalRowSx,
  totalPriceSx,
  inclusiveTaxesSx,
  actionButtonDefaultSx,
  deliveryEstimateSx,
  termsNoticeSx,
} from './OrderSummary.styles';

export const OrderSummary = React.memo(function OrderSummary({
  showCouponInput = true,
  actionButton,
  sx,
}: OrderSummaryProps) {
  const { totals, progress } = useOrderSummary();

  return (
    <Card sx={[summaryCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="h4" sx={titleSx}>
        Order summary
      </Typography>

      {/* Free Shipping Alert & Progress */}
      <FreeShippingBar
        subtotal={totals.subtotal}
        freeShippingThreshold={totals.freeShippingThreshold}
        amountNeededForFreeShipping={totals.amountNeededForFreeShipping}
        hasFreeShipping={totals.hasFreeShipping}
        progress={progress}
      />

      {/* Coupon input */}
      {showCouponInput && (
        <Box sx={couponWrapperSx}>
          <CouponInput />
        </Box>
      )}

      {/* Cost Breakdown */}
      <Box sx={breakdownListSx}>
        <Box sx={rowBetweenSx}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Subtotal ({totals.itemCount} items)
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {formatPrice(totals.subtotal)}
          </Typography>
        </Box>

        {totals.discount > 0 && (
          <Box sx={rowBetweenSx}>
            <Typography variant="body2" sx={{ color: 'success.main' }}>
              Discount {totals.appliedCoupon && `(${totals.appliedCoupon})`}
            </Typography>
            <Typography
              variant="body2"
              sx={{ fontWeight: 600, color: 'success.main' }}
            >
              -{formatPrice(totals.discount)}
            </Typography>
          </Box>
        )}

        <Box sx={rowBetweenSx}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Shipping
          </Typography>
          <Typography variant="body2" sx={{ fontWeight: 600 }}>
            {totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}
          </Typography>
        </Box>

        {totals.codFee > 0 && (
          <Box sx={rowBetweenSx}>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Cash on delivery fee
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>
              {formatPrice(totals.codFee)}
            </Typography>
          </Box>
        )}
      </Box>

      <Divider sx={dividerSx} />

      {/* Grand Total */}
      <Box sx={totalRowSx}>
        <Typography variant="h6" sx={{ fontWeight: 700 }}>
          Total
        </Typography>
        <Typography variant="h4" sx={totalPriceSx}>
          {formatPrice(totals.total)}
        </Typography>
      </Box>

      <Typography variant="caption" sx={inclusiveTaxesSx}>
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
          sx={actionButtonDefaultSx}
        >
          Proceed to checkout · {formatPrice(totals.total)}
        </Button>
      )}

      {/* Delivery Estimate */}
      <Box sx={deliveryEstimateSx}>
        <LocalShippingOutlinedIcon sx={{ fontSize: 18 }} />
        <Typography variant="caption">
          Estimated delivery: {siteConfig.commerce.estimatedDeliveryDays}
        </Typography>
      </Box>

      <Typography variant="caption" sx={termsNoticeSx}>
        By placing your order you agree to our{' '}
        <Link
          href="/terms"
          style={{ color: 'inherit', textDecoration: 'underline' }}
        >
          Terms of use
        </Link>{' '}
        and{' '}
        <Link
          href="/privacy"
          style={{ color: 'inherit', textDecoration: 'underline' }}
        >
          Privacy policy
        </Link>
        .
      </Typography>
    </Card>
  );
});

