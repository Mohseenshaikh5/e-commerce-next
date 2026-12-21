'use client';

import * as React from 'react';
import Link from 'next/link';
import { Badge, Box, Paper, Typography } from '@mui/material';
import HomeOutlinedIcon from '@mui/icons-material/HomeOutlined';
import HomeIcon from '@mui/icons-material/Home';
import StorefrontOutlinedIcon from '@mui/icons-material/StorefrontOutlined';
import StorefrontIcon from '@mui/icons-material/Storefront';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import FavoriteIcon from '@mui/icons-material/Favorite';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import PersonIcon from '@mui/icons-material/Person';
import { badgeStyles } from '../Header/Header.styles';
import { useMobileBottomNav } from './useMobileBottomNav';
import {
  bottomNavLabelStyles,
  bottomNavListStyles,
  bottomNavPaperStyles,
  getBottomNavItemStyles,
} from './MobileBottomNav.styles';

export const MobileBottomNav = React.memo(function MobileBottomNav() {
  const {
    pathname,
    isHidden,
    cartCount,
    wishlistCount,
    accountHref,
    handleOpenBag,
  } = useMobileBottomNav();

  if (isHidden) {
    return null;
  }

  const isHome = pathname === '/';
  const isShop = pathname.startsWith('/shop') || pathname.startsWith('/product');
  const isWishlist = pathname.startsWith('/wishlist');
  const isAccount = pathname.startsWith('/account') || pathname.startsWith('/orders');

  return (
    <Paper component="nav" aria-label="Mobile quick navigation" elevation={4} sx={bottomNavPaperStyles}>
      <Box sx={bottomNavListStyles}>
        <Box component={Link} href="/" sx={getBottomNavItemStyles(isHome)} aria-label="Home">
          {isHome ? <HomeIcon fontSize="small" /> : <HomeOutlinedIcon fontSize="small" />}
          <Typography component="span" sx={bottomNavLabelStyles}>
            Home
          </Typography>
        </Box>

        <Box component={Link} href="/shop" sx={getBottomNavItemStyles(isShop)} aria-label="Shop">
          {isShop ? <StorefrontIcon fontSize="small" /> : <StorefrontOutlinedIcon fontSize="small" />}
          <Typography component="span" sx={bottomNavLabelStyles}>
            Shop
          </Typography>
        </Box>

        <Box component={Link} href="/wishlist" sx={getBottomNavItemStyles(isWishlist)} aria-label="Wishlist">
          <Badge badgeContent={wishlistCount} color="primary" sx={badgeStyles}>
            {isWishlist ? <FavoriteIcon fontSize="small" /> : <FavoriteBorderIcon fontSize="small" />}
          </Badge>
          <Typography component="span" sx={bottomNavLabelStyles}>
            Saved
          </Typography>
        </Box>

        <Box
          component="button"
          type="button"
          onClick={handleOpenBag}
          sx={getBottomNavItemStyles(false)}
          aria-label="Shopping Bag"
        >
          <Badge badgeContent={cartCount} color="primary" sx={badgeStyles}>
            <ShoppingBagOutlinedIcon fontSize="small" />
          </Badge>
          <Typography component="span" sx={bottomNavLabelStyles}>
            Bag
          </Typography>
        </Box>

        <Box component={Link} href={accountHref} sx={getBottomNavItemStyles(isAccount)} aria-label="Account">
          {isAccount ? <PersonIcon fontSize="small" /> : <PersonOutlineIcon fontSize="small" />}
          <Typography component="span" sx={bottomNavLabelStyles}>
            Account
          </Typography>
        </Box>
      </Box>
    </Paper>
  );
});
