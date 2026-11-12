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
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { siteConfig } from '@/config/site';

const navItems = [
  { label: 'Dashboard', href: '/admin', icon: <DashboardOutlinedIcon fontSize="small" /> },
  { label: 'Orders', href: '/admin/orders', icon: <ShoppingBagOutlinedIcon fontSize="small" /> },
  { label: 'Products', href: '/admin/products', icon: <CategoryOutlinedIcon fontSize="small" /> },
  { label: 'Inventory', href: '/admin/inventory', icon: <Inventory2OutlinedIcon fontSize="small" /> },
  { label: 'Customers', href: '/admin/customers', icon: <PeopleAltOutlinedIcon fontSize="small" /> },
  { label: 'Coupons and offers', href: '/admin/coupons', icon: <LocalOfferOutlinedIcon fontSize="small" /> },
  { label: 'Reviews', href: '/admin/reviews', icon: <RateReviewOutlinedIcon fontSize="small" /> },
  { label: 'Banners and content', href: '/admin/content', icon: <ImageOutlinedIcon fontSize="small" /> },
  { label: 'Reports', href: '/admin/reports', icon: <AssessmentOutlinedIcon fontSize="small" /> },
  { label: 'Settings', href: '/admin/settings', icon: <SettingsOutlinedIcon fontSize="small" /> },
];

export const AdminSidebar = React.memo(function AdminSidebar() {
  const pathname = usePathname();

  return (
    <Box
      sx={{
        width: 240,
        flexShrink: 0,
        backgroundColor: '#2A1E1E',
        color: '#FFFFFF',
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        p: 2.5,
      }}
    >
      {/* Brand Header */}
      <Box sx={{ mb: 4, px: 1 }}>
        <Typography
          variant="h4"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontWeight: 600,
            fontSize: '1.75rem',
            color: '#FFFFFF',
            lineHeight: 1,
          }}
        >
          {siteConfig.name}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: 'rgba(255, 255, 255, 0.5)',
            letterSpacing: '0.12em',
            fontWeight: 700,
            display: 'block',
            mt: 0.5,
          }}
        >
          STORE ADMIN
        </Typography>
      </Box>

      {/* Navigation Links */}
      <List disablePadding sx={{ flexGrow: 1 }}>
        {navItems.map((item) => {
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
              sx={{
                borderRadius: '12px',
                mb: 0.75,
                px: 2,
                py: 1,
                backgroundColor: isActive ? '#FFFFFF' : 'transparent',
                color: isActive ? '#2A1E1E' : 'rgba(255, 255, 255, 0.85)',
                fontWeight: isActive ? 600 : 400,
                '&:hover': {
                  backgroundColor: isActive
                    ? '#FFFFFF'
                    : 'rgba(255, 255, 255, 0.08)',
                  color: isActive ? '#2A1E1E' : '#FFFFFF',
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 32,
                  color: isActive ? '#2A1E1E' : 'inherit',
                }}
              >
                {item.icon}
              </ListItemIcon>
              <ListItemText
                primary={item.label}
                primaryTypographyProps={{
                  fontSize: '0.875rem',
                  color: isActive ? '#2A1E1E' : '#FFFFFF',
                  fontWeight: isActive ? 600 : 500,
                }}
              />
            </ListItemButton>
          );
        })}
      </List>

      <Divider sx={{ my: 2, borderColor: 'rgba(255, 255, 255, 0.12)' }} />

      {/* Back to store link */}
      <Box sx={{ px: 1, pb: 1 }}>
        <Link
          href="/"
          prefetch={true}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            color: 'rgba(255, 255, 255, 0.7)',
            textDecoration: 'none',
            fontSize: '0.875rem',
            padding: '8px 12px',
            borderRadius: '8px',
          }}
        >
          <ArrowBackIcon fontSize="small" />
          <span>Back to store</span>
        </Link>
      </Box>
    </Box>
  );
});
