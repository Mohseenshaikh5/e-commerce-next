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
  Drawer,
  IconButton,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import CloseIcon from '@mui/icons-material/Close';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LogoutIcon from '@mui/icons-material/Logout';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Loader } from '@/components/common';
import { siteConfig } from '@/config/site';
import { useAuth } from '@/features/auth';
import { AdminSidebarProps } from './AdminSidebar.types';
import { adminNavItems } from './AdminSidebar.constants';
import {
  rootSidebarStyles,
  mobileTopBarStyles,
  mobileDrawerPaperStyles,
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
  const router = useRouter();
  const { logout } = useAuth();
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleAdminLogout = async (onNavigate?: () => void) => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout('admin');
      onNavigate?.();
      router.replace('/admin/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <>
      {/* Brand Header */}
      <Box sx={{ ...brandContainerStyles, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Box>
          <Typography variant="h4" sx={brandTitleStyles}>
            {siteConfig.name}
          </Typography>
          <Typography variant="caption" sx={brandCaptionStyles}>
            STORE ADMIN
          </Typography>
        </Box>
        {onNavigate && (
          <IconButton
            aria-label="Close admin menu"
            onClick={onNavigate}
            sx={{ color: 'rgba(255, 255, 255, 0.8)' }}
          >
            <CloseIcon />
          </IconButton>
        )}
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
              onClick={onNavigate}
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

      {/* Back to store & Sign out */}
      <Box sx={{ ...backContainerStyles, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Box
          component={Link}
          href="/"
          prefetch={true}
          onClick={onNavigate}
          sx={backLinkSx}
        >
          <ArrowBackIcon fontSize="small" />
          <span>Back to store</span>
        </Box>
        <Box
          component="button"
          type="button"
          disabled={isLoggingOut}
          aria-busy={isLoggingOut || undefined}
          onClick={() => handleAdminLogout(onNavigate)}
          sx={{
            ...backLinkSx,
            background: 'none',
            border: 'none',
            padding: 0,
            cursor: isLoggingOut ? 'not-allowed' : 'pointer',
            opacity: isLoggingOut ? 0.7 : 1,
            font: 'inherit',
            textAlign: 'left',
          }}
        >
          {isLoggingOut ? (
            <Loader inline size={16} label="Signing out" />
          ) : (
            <LogoutIcon fontSize="small" />
          )}
          <span>{isLoggingOut ? 'Signing out...' : 'Sign out'}</span>
        </Box>
      </Box>
    </>
  );

  return (
    <>
      {/* Mobile Top Header Bar */}
      <Box sx={mobileTopBarStyles}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            aria-label="Open admin navigation"
            onClick={() => setMobileOpen(true)}
            sx={{ color: '#FFFFFF' }}
          >
            <MenuIcon />
          </IconButton>
          <Typography
            variant="h6"
            sx={{ fontFamily: 'var(--font-fraunces), serif', fontWeight: 600 }}
          >
            {siteConfig.name} Admin
          </Typography>
        </Box>

        <Box
          component={Link}
          href="/"
          sx={{
            color: 'rgba(255,255,255,0.85)',
            fontSize: '0.8125rem',
            textDecoration: 'none',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 0.5,
            px: 1.5,
            py: 0.75,
            borderRadius: '999px',
            border: '1px solid rgba(255,255,255,0.2)',
          }}
        >
          <ArrowBackIcon sx={{ fontSize: 15 }} />
          <span>Store</span>
        </Box>
      </Box>

      {/* Mobile Navigation Drawer */}
      <Drawer
        anchor="left"
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        sx={{ display: { xs: 'block', md: 'none' } }}
        PaperProps={{ sx: mobileDrawerPaperStyles }}
      >
        {renderSidebarContent(() => setMobileOpen(false))}
      </Drawer>

      {/* Desktop Fixed Sidebar */}
      <Box sx={rootSidebarStyles}>{renderSidebarContent()}</Box>
    </>
  );
});

