'use client';

import * as React from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  List,
  ListItemButton,
  ListItemText,
  Divider,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import Link from 'next/link';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  selectIsMobileNavOpen,
  setMobileNavOpen,
} from '@/features/ui/uiSlice';
import { siteConfig } from '@/config/site';

export const MobileNavDrawer = React.memo(function MobileNavDrawer() {
  const dispatch = useAppDispatch();
  const isOpen = useAppSelector(selectIsMobileNavOpen);

  const handleClose = () => {
    dispatch(setMobileNavOpen(false));
  };

  return (
    <Drawer
      anchor="left"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{
        sx: {
          width: 280,
          backgroundColor: 'background.default',
          p: 3,
        },
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
        }}
      >
        <Typography
          variant="h5"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontWeight: 600,
          }}
        >
          {siteConfig.name}
        </Typography>
        <IconButton onClick={handleClose} aria-label="close menu">
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <List disablePadding>
        {siteConfig.navLinks.map((link) => (
          <ListItemButton
            key={link.label}
            component={Link}
            href={link.href}
            prefetch={true}
            onClick={handleClose}
            sx={{
              borderRadius: 2,
              mb: 0.5,
              color: (link as any).highlight ? 'primary.main' : 'text.primary',
              fontWeight: (link as any).highlight ? 600 : 500,
            }}
          >
            <ListItemText primary={link.label} />
          </ListItemButton>
        ))}
      </List>

      <Divider sx={{ my: 2 }} />

      <Typography variant="caption" sx={{ color: 'text.secondary', px: 1, mb: 1, display: 'block' }}>
        ACCOUNT
      </Typography>
      <List disablePadding dense>
        <ListItemButton component={Link} href="/account" prefetch={true} onClick={handleClose}>
          <ListItemText primary="My Account" />
        </ListItemButton>
        <ListItemButton component={Link} href="/account/orders" prefetch={true} onClick={handleClose}>
          <ListItemText primary="Order History" />
        </ListItemButton>
        <ListItemButton component={Link} href="/wishlist" prefetch={true} onClick={handleClose}>
          <ListItemText primary="Wishlist" />
        </ListItemButton>
        <ListItemButton component={Link} href="/admin" prefetch={true} onClick={handleClose}>
          <ListItemText primary="Admin Dashboard" sx={{ color: 'primary.main', fontWeight: 600 }} />
        </ListItemButton>
      </List>
    </Drawer>
  );
});
