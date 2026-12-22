import * as React from 'react';
import DashboardOutlinedIcon from '@mui/icons-material/DashboardOutlined';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import PeopleAltOutlinedIcon from '@mui/icons-material/PeopleAltOutlined';
import LocalOfferOutlinedIcon from '@mui/icons-material/LocalOfferOutlined';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import AssessmentOutlinedIcon from '@mui/icons-material/AssessmentOutlined';
import InsightsOutlinedIcon from '@mui/icons-material/InsightsOutlined';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';

export interface AdminNavItem {
  label: string;
  href: string;
  icon: React.ReactElement;
}

export const adminNavItems: AdminNavItem[] = [
  { label: 'Dashboard', href: '/admin', icon: <DashboardOutlinedIcon fontSize="small" /> },
  { label: 'Orders', href: '/admin/orders', icon: <ShoppingBagOutlinedIcon fontSize="small" /> },
  { label: 'Products', href: '/admin/products', icon: <CategoryOutlinedIcon fontSize="small" /> },
  { label: 'Inventory', href: '/admin/inventory', icon: <Inventory2OutlinedIcon fontSize="small" /> },
  { label: 'Customers', href: '/admin/customers', icon: <PeopleAltOutlinedIcon fontSize="small" /> },
  { label: 'Coupons and offers', href: '/admin/coupons', icon: <LocalOfferOutlinedIcon fontSize="small" /> },
  { label: 'Reviews', href: '/admin/reviews', icon: <RateReviewOutlinedIcon fontSize="small" /> },
  { label: 'Hero Banners', href: '/admin/banners', icon: <ImageOutlinedIcon fontSize="small" /> },
  { label: 'Store Content', href: '/admin/content', icon: <ImageOutlinedIcon fontSize="small" /> },
  { label: 'Analytics', href: '/admin/analytics', icon: <InsightsOutlinedIcon fontSize="small" /> },
  { label: 'Reports', href: '/admin/reports', icon: <AssessmentOutlinedIcon fontSize="small" /> },
  { label: 'Settings', href: '/admin/settings', icon: <SettingsOutlinedIcon fontSize="small" /> },
];

