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
  Collapse,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import FavoriteBorderIcon from '@mui/icons-material/FavoriteBorder';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import MenuIcon from '@mui/icons-material/Menu';
import Link from 'next/link';
import { Loader } from '@/components/common';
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
  desktopActionIconStyles,
  mobileSearchButtonStyles,
  mobileSearchDrawerStyles,
  mobileSearchInputBoxStyles,
  mobileCategoryStripStyles,
  getMobileCategoryChipStyles,
  userMenuPaperPropsSx,
  badgeStyles,
} from './Header.styles';

export const Header = React.memo(function Header(_props: HeaderProps) {
  const {
    displayCartCount,
    displayWishlistCount,
    displayIsAuthenticated,
    isLoggingOut,
    searchQuery,
    setSearchQuery,
    searchFocused,
    setSearchFocused,
    mobileSearchOpen,
    handleToggleMobileSearch,
    isSearching,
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
    handleNavigateLogin,
    handleNavigateRegister,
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
          {/* Mobile Search Toggle */}
          <IconButton
            aria-label={mobileSearchOpen ? 'Close search' : 'Search products'}
            aria-expanded={mobileSearchOpen}
            onClick={handleToggleMobileSearch}
            sx={mobileSearchButtonStyles}
          >
            {mobileSearchOpen ? <CloseIcon /> : <SearchIcon />}
          </IconButton>

          {/* Search Bar (Desktop) */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={getSearchFormStyles(searchFocused)}
          >
            <SearchIcon sx={searchIconStyles} />
            <InputBase
              placeholder="Search lipstick, serum, SPF"
              inputProps={{ 'aria-label': 'Search products' }}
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

          {/* Account Icon (sm+; mobile uses bottom nav & drawer) */}
          <IconButton
            aria-label="Account"
            onClick={handleOpenUserMenu}
            sx={desktopActionIconStyles}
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
              <MenuItem key="logout" onClick={handleLogout} disabled={isLoggingOut}>
                {isLoggingOut ? (
                  <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                    <Loader inline size={14} label="Signing out" />
                    <span>Signing out...</span>
                  </Box>
                ) : (
                  'Sign Out'
                )}
              </MenuItem>,
            ] : [
              <MenuItem key="login" onClick={handleNavigateLogin}>
                Sign In
              </MenuItem>,
              <MenuItem key="register" onClick={handleNavigateRegister}>
                Create Account
              </MenuItem>,
            ]}
          </Menu>

          {/* Wishlist Icon (sm+; mobile uses bottom nav & drawer) */}
          <IconButton
            component={Link}
            href="/wishlist"
            prefetch={true}
            aria-label="Wishlist"
            sx={desktopActionIconStyles}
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

      {/* Expandable Mobile Search Bar */}
      <Collapse in={mobileSearchOpen} unmountOnExit>
        <Box sx={mobileSearchDrawerStyles}>
          <Box component="form" onSubmit={handleSearchSubmit} sx={mobileSearchInputBoxStyles}>
            <SearchIcon sx={searchIconStyles} />
            <InputBase
              autoFocus
              placeholder="Search lipstick, serum, SPF"
              inputProps={{ 'aria-label': 'Search products on mobile' }}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              sx={searchInputStyles}
            />
            {searchQuery && (
              <IconButton
                size="small"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            )}
          </Box>

          {debouncedSearch && (
            <Paper elevation={1} sx={{ mt: 1, borderRadius: '1px', maxHeight: 260, overflowY: 'auto' }}>
              <List dense disablePadding>
                {isSearching ? (
                  <Box sx={{ p: 2, textAlign: 'center', color: 'text.secondary' }}>
                    <Typography variant="body2">Searching...</Typography>
                  </Box>
                ) : searchResults && searchResults.items.length > 0 ? (
                  searchResults.items.slice(0, 6).map((prod) => (
                    <ListItemButton
                      key={prod.id}
                      onClick={() => handleProductClick(prod.slug)}
                      sx={{ py: 1, minHeight: 44 }}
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
      </Collapse>

      {/* Mobile Scrollable Category Navigation Strip */}
      <Box
        component="nav"
        aria-label="Quick category links"
        className="no-scrollbar"
        sx={mobileCategoryStripStyles}
      >
        {siteConfig.navLinks.map((link) => {
          const isHighlighted = 'highlight' in link ? Boolean(link.highlight) : false;
          return (
            <Box
              key={link.label}
              component={Link}
              href={link.href}
              prefetch={true}
              sx={getMobileCategoryChipStyles(isHighlighted)}
            >
              {link.label}
            </Box>
          );
        })}
      </Box>
    </AppBar>
  );
});

