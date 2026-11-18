'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { siteConfig } from '@/config/site';
import { AdminSidebarProps } from './AdminSidebar.types';
import { adminNavItems } from './AdminSidebar.constants';
import {
  rootSidebarStyles,
  brandContainerStyles,
  brandTitleStyles,
  brandCaptionStyles,
  navListStyles,
  getNavItemButtonStyles,
  getNavItemIconStyles,
  getNavItemTextProps,
  dividerStyles,
  backContainerStyles,
  backLinkSx,
} from './AdminSidebar.styles';

export const AdminSidebar = React.memo(function AdminSidebar(_props: AdminSidebarProps) {
  const pathname = usePathname();

  return (
    <Box sx={rootSidebarStyles}>
      {/* Brand Header */}
      <Box sx={brandContainerStyles}>
        <Typography variant="h4" sx={brandTitleStyles}>
          {siteConfig.name}
        </Typography>
        <Typography variant="caption" sx={brandCaptionStyles}>
          STORE ADMIN
        </Typography>
      </Box>

      {/* Navigation Links */}
      <List disablePadding sx={navListStyles}>
        {adminNavItems.map((item) => {
          const isActive =
            item.href === '/admin'
              ? pathname === '/admin'
              : pathname.startsWith(item.href);

          return (
            <ListItemButton
              key={item.label}
              component={Link}
              href={item.href}
              prefetch={true}
              sx={getNavItemButtonStyles(isActive)}
            >
              <ListItemIcon sx={getNavItemIconStyles(isActive)}>
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={getNavItemTextProps(isActive)}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={dividerStyles} />

      {/* Back to store link */}
      <Box sx={backContainerStyles}>
        <Box
          component={Link}
          href="/"
          prefetch={true}
          sx={backLinkSx}
        >
          <ArrowBackIcon fontSize="small" />
          <span>Back to store</span>
        </Box>
      </Box>
    </Box>
  );
});

