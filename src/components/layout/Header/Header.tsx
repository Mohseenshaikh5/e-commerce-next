'use client';

import * as React from 'react';
import {
  AppBar,
  Toolbar,
  Box,
  Typography,
  IconButton,
  Badge,
  InputBase,
  Menu,
  MenuItem,
  Divider,
  Paper,
  List,
  ListItemButton,
  ListItemText,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import Link from 'next/link';
import { siteConfig } from '@/config/site';
import { formatPrice } from '@/lib/format';
import { HeaderProps } from './Header.types';
import { useHeader } from './useHeader';
import {
  appBarStyles,
  toolbarStyles,
  brandGroupStyles,
  mobileMenuButtonStyles,
  brandTitleStyles,
  desktopNavStyles,
  getDesktopNavLinkStyles,
  rightGroupStyles,
  getSearchFormStyles,
  searchIconStyles,
  searchInputStyles,
  searchDropdownPaperStyles,
  iconButtonStyles,
  userMenuPaperPropsSx,
  badgeStyles,
  adminMenuItemStyles,
} from './Header.styles';

export const Header = React.memo(function Header(_props: HeaderProps) {
  const {
    displayCartCount,
    displayWishlistCount,
    displayIsAuthenticated,
    displayIsAdmin,
    searchQuery,
    setSearchQuery,
    searchFocused,
    setSearchFocused,
    debouncedSearch,
    searchResults,
    userMenuAnchor,
    handleSearchSubmit,
    handleProductClick,
    handleToggleMobileNav,
    handleToggleCartDrawer,
    handleOpenUserMenu,
    handleCloseUserMenu,
    handleNavigateAccount,
    handleNavigateOrders,
    handleNavigateAdmin,
    handleNavigateLogin,
    handleLogout,
  } = useHeader();

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={appBarStyles}
    >
      <Toolbar sx={toolbarStyles}>
        {/* Left: Mobile hamburger & Logo */}
        <Box sx={brandGroupStyles}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="open drawer"
            onClick={handleToggleMobileNav}
            sx={mobileMenuButtonStyles}
          >
            <MenuIcon />
          </IconButton>

          <Link href="/" prefetch={true} style={{ textDecoration: 'none', color: 'inherit' }}>
            <Typography
              variant="h4"
              component="span"
              sx={brandTitleStyles}
            >
              {siteConfig.name}
            </Typography>
          </Link>
        </Box>

        {/* Center: Desktop Navigation Links */}
        <Box component="nav" sx={desktopNavStyles}>
          {siteConfig.navLinks.map((link) => {
            const isHighlighted = 'highlight' in link ? Boolean(link.highlight) : false;
            return (
              <Link
                key={link.label}
                href={link.href}
                prefetch={true}
                style={{ textDecoration: 'none' }}
              >
                <Typography
                  variant="body2"
                  component="span"
                  sx={getDesktopNavLinkStyles(isHighlighted)}
                >
                  {link.label}
                </Typography>
              </Link>
            );
          })}
        </Box>

        {/* Right: Search + Account + Wishlist + Bag */}
        <Box sx={rightGroupStyles}>
          {/* Search Bar (Desktop) */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={getSearchFormStyles(searchFocused)}
          >
            <SearchIcon sx={searchIconStyles} />
            <InputBase
              placeholder="Search lipstick, serum, SPF"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              sx={searchInputStyles}
            />

            {/* Quick search dropdown */}
            {searchFocused && debouncedSearch && searchResults && (
              <Paper
                elevation={3}
                sx={searchDropdownPaperStyles}
              >
                <List dense disablePadding>
                  {searchResults.items.length > 0 ? (
                    searchResults.items.map((prod) => (
                      <ListItemButton
                        key={prod.id}
                        onMouseDown={() => handleProductClick(prod.slug)}
                        sx={{ py: 1 }}
                      >
                        <ListItemText
                          primary={prod.name}
                          secondary={`${prod.category} · ${formatPrice(prod.price)}`}
                          primaryTypographyProps={{ fontWeight: 600, fontSize: '0.875rem' }}
                          secondaryTypographyProps={{ fontSize: '0.75rem' }}
                        />
                      </ListItemButton>
                    ))
                  ) : (
                    <Box sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                      <Typography variant="body2">No products found</Typography>
                    </Box>
                  )}
                </List>
              </Paper>
            )}
          </Box>

          {/* Account Icon */}
          <IconButton
            aria-label="Account"
            onClick={handleOpenUserMenu}
            sx={iconButtonStyles}
          >
            <PersonOutlineIcon />
          </IconButton>

          <Menu
            anchorEl={userMenuAnchor}
            open={Boolean(userMenuAnchor)}
            onClose={handleCloseUserMenu}
            PaperProps={{
              sx: userMenuPaperPropsSx,
            }}
          >
            {displayIsAuthenticated ? [
              <MenuItem key="account" onClick={handleNavigateAccount}>
                My Account
              </MenuItem>,
              <MenuItem key="orders" onClick={handleNavigateOrders}>
                My Orders
              </MenuItem>,
              <Divider key="div1" />,
              displayIsAdmin && (
                <MenuItem
                  key="admin"
                  onClick={handleNavigateAdmin}
                  sx={adminMenuItemStyles}
                >
                  Admin Dashboard
                </MenuItem>
              ),
              <MenuItem key="logout" onClick={handleLogout}>
                Sign Out
              </MenuItem>,
            ] : (
              <MenuItem onClick={handleNavigateLogin}>
                Sign In / Register
              </MenuItem>
            )}
          </Menu>

          {/* Wishlist Icon */}
          <IconButton
            component={Link}
            href="/wishlist"
            prefetch={true}
            aria-label="Wishlist"
            sx={iconButtonStyles}
          >
            <Badge
              badgeContent={displayWishlistCount}
              color="primary"
              sx={badgeStyles}
            >
              <FavoriteBorderIcon />
            </Badge>
          </IconButton>

          {/* Cart Bag Icon */}
          <IconButton
            aria-label="Shopping Bag"
            onClick={handleToggleCartDrawer}
            sx={iconButtonStyles}
          >
            <Badge
              badgeContent={displayCartCount}
              color="primary"
              sx={badgeStyles}
            >
              <ShoppingBagOutlinedIcon />
            </Badge>
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
});

