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
import { siteConfig } from '@/config/site';
import { MobileNavDrawerProps } from './MobileNavDrawer.types';
import { useMobileNavDrawer } from './useMobileNavDrawer';
import {
  paperStyles,
  headerRowStyles,
  brandTitleStyles,
  getNavLinkItemStyles,
  accountSectionTitleStyles,
  adminLinkTextStyles,
} from './MobileNavDrawer.styles';

export const MobileNavDrawer = React.memo(function MobileNavDrawer(_props: MobileNavDrawerProps) {
  const { isOpen, handleClose } = useMobileNavDrawer();

  return (
    <Drawer
      anchor="left"
      open={isOpen}
      onClose={handleClose}
      PaperProps={{
        sx: paperStyles,
      }}
    >
      <Box sx={headerRowStyles}>
        <Typography variant="h5" sx={brandTitleStyles}>
          {siteConfig.name}
        </Typography>
        <IconButton onClick={handleClose} aria-label="close menu">
          <CloseIcon />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 2 }} />

      <List disablePadding>
        {siteConfig.navLinks.map((link) => {
          const isHighlighted = 'highlight' in link ? Boolean(link.highlight) : false;
          return (
            <ListItemButton
              key={link.label}
              component={Link}
              href={link.href}
              prefetch={true}
              onClick={handleClose}
              sx={getNavLinkItemStyles(isHighlighted)}
            >
              <ListItemText primary={link.label} />
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ my: 2 }} />

      <Typography variant="caption" sx={accountSectionTitleStyles}>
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
          <ListItemText primary="Admin Dashboard" sx={adminLinkTextStyles} />
        </ListItemButton>
      </List>
    </Drawer>
  );
});

