'use client';

import * as React from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  Button,
  Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectIsCartDrawerOpen,
  setCartDrawerOpen,
} from '@/features/ui/uiSlice';
import {
  selectCartItems,
  removeFromCart,
  updateQuantity,
} from '@/features/cart/cartSlice';
import { CartItemRow } from './CartItemRow';
import { useCartTotals } from '@/hooks/useCartTotals';
import { formatPrice } from '@/lib/format';
import { EmptyState } from '@/components/common/EmptyState';

export const CartDrawer = React.memo(function CartDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsCartDrawerOpen);
  const items = useAppSelector(selectCartItems);
  const totals = useCartTotals();

  const handleClose = () => {
    dispatch(setCartDrawerOpen(false));
  };

  return (
    <Drawer
      anchor="right"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 420 },
          maxWidth: '100%',
          backgroundColor: 'background.default',
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      {/* Drawer Header */}
      <Box
        sx={{
          p: 2.5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontWeight: 600,
          }}
        >
          Your Bag ({totals.itemCount})
        </Typography>

        <IconButton
          onClick={handleClose}
          aria-label="close bag"
          sx={{ minWidth: 44, minHeight: 44 }}
        >
          <CloseIcon />
        </IconButton>
      </Box>

      {/* Drawer Content */}
      <Box
        sx={{
          flexGrow: 1,
          overflowY: 'auto',
          px: 2.5,
          py: 1,
        }}
      >
        {items.length > 0 ? (
          items.map((item) => (
            <CartItemRow
              key={item.id}
              item={item}
              onUpdateQuantity={(id, qty) =>
                dispatch(updateQuantity({ id, quantity: qty }))
              }
              onRemove={(id) => dispatch(removeFromCart(id))}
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
            sx={{ border: 'none', backgroundColor: 'transparent', my: 4 }}
          />
        )}
      </Box>

      {/* Drawer Footer */}
      {items.length > 0 && (
        <Box
          sx={{
            p: 2.5,
            borderTop: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'background.paper',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              mb: 1,
            }}
          >
            <Typography variant="body1" sx={{ fontWeight: 500, color: 'text.secondary' }}>
              Subtotal
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 700 }}>
              {formatPrice(totals.subtotal)}
            </Typography>
          </Box>

          <Typography
            variant="caption"
            sx={{ color: 'text.secondary', display: 'block', mb: 2 }}
          >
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
            sx={{
              py: 1.5,
              borderRadius: '999px',
              fontSize: '1rem',
              fontWeight: 600,
            }}
          >
            Checkout · {formatPrice(totals.total)}
          </Button>
        </Box>
      )}
    </Drawer>
  );
});

