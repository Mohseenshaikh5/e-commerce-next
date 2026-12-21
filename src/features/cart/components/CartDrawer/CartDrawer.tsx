'use client';

import * as React from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import Link from 'next/link';
import { CartItemRow } from '../CartItemRow';
import { CouponInput } from '../CouponInput';
import { FreeShippingBar } from '../FreeShippingBar';
import { formatPrice } from '@/lib/format';
import { EmptyState } from '@/components/common/EmptyState';
import { CartDrawerProps } from './CartDrawer.types';
import { useCartDrawer } from './useCartDrawer';
import {
  drawerPaperSx,
  drawerHeaderSx,
  headerTitleSx,
  closeButtonSx,
  drawerContentSx,
  drawerFooterSx,
  subtotalRowSx,
  taxesNoticeSx,
  checkoutButtonSx,
  emptyStateSx,
} from './CartDrawer.styles';

export const CartDrawer = React.memo(function CartDrawer(_props: CartDrawerProps) {
  const {
    isOpen,
    items,
    totals,
    handleClose,
    handleUpdateQuantity,
    handleRemove,
  } = useCartDrawer();

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{
        sx: drawerPaperSx,
      }}
    >
      {/* Drawer Header */}
      <Box sx={drawerHeaderSx}>
        <Typography variant="h6" sx={headerTitleSx}>
          Your Bag ({totals.itemCount})
        </Typography>

        <IconButton
          onClick={handleClose}
          aria-label="close bag"
          sx={closeButtonSx}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Drawer Content */}
      <Box sx={drawerContentSx}>
        {items.length > 0 && (
          <Box sx={{ mt: 1.5, mb: 1 }}>
            <FreeShippingBar
              subtotal={totals.subtotal}
              freeShippingThreshold={totals.freeShippingThreshold}
              amountNeededForFreeShipping={totals.amountNeededForFreeShipping}
              hasFreeShipping={totals.hasFreeShipping}
            />
          </Box>
        )}

        {items.length > 0 ? (
          items.map((item) => (
            <CartItemRow
              key={item.id}
              item={item}
              onUpdateQuantity={handleUpdateQuantity}
              onRemove={handleRemove}
            />
          ))
        ) : (
          <EmptyState
            title="Your bag is empty"
            description="Looks like you haven't added any products to your bag yet."
            icon={<ShoppingBagOutlinedIcon sx={{ fontSize: 32 }} />}
            actionText="Start shopping"
            actionHref="/shop"
            onAction={handleClose}
            sx={emptyStateSx}
          />
        )}
      </Box>

      {/* Drawer Footer */}
      {items.length > 0 && (
        <Box sx={drawerFooterSx}>
          <Box sx={{ mb: 1.75 }}>
            <CouponInput />
          </Box>

          <Box sx={subtotalRowSx}>
            <Typography
              variant="body1"
              sx={{ fontWeight: 500, color: 'text.secondary' }}
            >
              Subtotal
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {formatPrice(totals.subtotal)}
            </Typography>
          </Box>

          <Typography variant="caption" sx={taxesNoticeSx}>
            Taxes and shipping calculated at checkout
          </Typography>

          <Button
            component={Link}
            href="/checkout"
            onClick={handleClose}
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            sx={checkoutButtonSx}
          >
            Checkout · {formatPrice(totals.total)}
          </Button>
        </Box>
      )}
    </Drawer>
  );
});

