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
import { useRouter } from 'next/navigation';
import { siteConfig } from '@/config/site';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCartItemCount } from '@/features/cart/cartSlice';
import { selectWishlistCount } from '@/features/wishlist/wishlistSlice';
import {
  toggleCartDrawer,
  toggleMobileNav,
} from '@/features/ui/uiSlice';
import { selectIsAuthenticated, selectIsAdmin, logout } from '@/features/auth/authSlice';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useDebounce } from '@/hooks/useDebounce';
import { formatPrice } from '@/lib/format';

export const Header = React.memo(function Header() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const cartCount = useAppSelector(selectCartItemCount);
  const wishlistCount = useAppSelector(selectWishlistCount);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);
  const isAdmin = useAppSelector(selectIsAdmin);

  // Client hydration guard for persisted storage
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const displayCartCount = mounted ? cartCount : 0;
  const displayWishlistCount = mounted ? wishlistCount : 0;
  const displayIsAuthenticated = mounted ? isAuthenticated : false;
  const displayIsAdmin = mounted ? isAdmin : false;

  // Search state
  const [searchQuery, setSearchQuery] = React.useState('');
  const [searchFocused, setSearchFocused] = React.useState(false);
  const debouncedSearch = useDebounce(searchQuery, 300);

  const { data: searchResults } = useGetProductsQuery(
    debouncedSearch ? { search: debouncedSearch } : undefined,
    { skip: !debouncedSearch }
  );

  // User menu anchor
  const [userMenuAnchor, setUserMenuAnchor] = React.useState<null | HTMLElement>(null);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchFocused(false);
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleProductClick = (slug: string) => {
    setSearchFocused(false);
    setSearchQuery('');
    router.push(`/product/${slug}`);
  };

  return (
    <AppBar
      position="sticky"
      color="inherit"
      elevation={0}
      sx={{
        backgroundColor: 'background.default',
        borderBottom: '1px solid',
        borderColor: 'divider',
        zIndex: 1100,
      }}
    >
      <Toolbar
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: { xs: 2, sm: 3, md: 4 },
          minHeight: { xs: 64, md: 72 },
        }}
      >
        {/* Left: Mobile hamburger & Logo */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <IconButton
            edge="start"
            color="inherit"
            aria-label="open drawer"
            onClick={() => dispatch(toggleMobileNav())}
            sx={{ display: { md: 'none' }, mr: 1, minWidth: 44, minHeight: 44 }}
          >
            <MenuIcon />
          </IconButton>

          <Link href="/" prefetch={true} style={{ textDecoration: 'none', color: 'inherit' }}>
            <Typography
              variant="h4"
              component="span"
              sx={{
                fontFamily: 'var(--font-fraunces), serif',
                fontWeight: 600,
                fontSize: { xs: '1.75rem', md: '2.125rem' },
                color: 'text.primary',
                letterSpacing: '-0.02em',
                lineHeight: 1,
              }}
            >
              {siteConfig.name}
            </Typography>
          </Link>
        </Box>

        {/* Center: Desktop Navigation Links */}
        <Box
          component="nav"
          sx={{
            display: { xs: 'none', md: 'flex' },
            alignItems: 'center',
            gap: 3.5,
          }}
        >
          {siteConfig.navLinks.map((link) => (
            <Link
              key={link.label}
              href={link.href}
              prefetch={true}
              style={{
                textDecoration: 'none',
              }}
            >
              <Typography
                variant="body2"
                component="span"
                sx={{
                  fontWeight: 500,
                  fontSize: '0.9375rem',
                  color: (link as any).highlight ? 'primary.main' : 'text.primary',
                  transition: 'color 0.2s ease',
                  '&:hover': {
                    color: 'primary.main',
                  },
                }}
              >
                {link.label}
              </Typography>
            </Link>
          ))}
        </Box>

        {/* Right: Search + Account + Wishlist + Bag */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: { xs: 0.5, sm: 1.5 } }}>
          {/* Search Bar (Desktop) */}
          <Box
            component="form"
            onSubmit={handleSearchSubmit}
            sx={{
              position: 'relative',
              display: { xs: 'none', sm: 'flex' },
              alignItems: 'center',
              backgroundColor: '#FFFFFF',
              borderRadius: '999px',
              border: '1px solid',
              borderColor: searchFocused ? 'primary.main' : 'divider',
              px: 2,
              py: 0.5,
              width: { sm: 200, md: 260 },
              transition: 'all 0.2s ease',
            }}
          >
            <SearchIcon sx={{ color: 'text.secondary', fontSize: 20, mr: 1 }} />
            <InputBase
              placeholder="Search lipstick, serum, SPF"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              sx={{
                fontSize: '0.875rem',
                color: 'text.primary',
                width: '100%',
                '& input::placeholder': {
                  color: 'text.secondary',
                  opacity: 0.75,
                },
              }}
            />

            {/* Quick search dropdown */}
            {searchFocused && debouncedSearch && searchResults && (
              <Paper
                elevation={3}
                sx={{
                  position: 'absolute',
                  top: '120%',
                  left: 0,
                  right: 0,
                  zIndex: 1200,
                  borderRadius: 3,
                  overflow: 'hidden',
                  maxHeight: 320,
                  overflowY: 'auto',
                }}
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
            onClick={(e) => setUserMenuAnchor(e.currentTarget)}
            sx={{
              color: 'text.primary',
              minWidth: 44,
              minHeight: 44,
              '&:hover': { color: 'primary.main', backgroundColor: 'blushSurface' },
            }}
          >
            <PersonOutlineIcon />
          </IconButton>

          <Menu
            anchorEl={userMenuAnchor}
            open={Boolean(userMenuAnchor)}
            onClose={() => setUserMenuAnchor(null)}
            PaperProps={{
              sx: {
                borderRadius: 3,
                mt: 1,
                minWidth: 200,
                boxShadow: '0 8px 30px rgba(42, 30, 30, 0.1)',
              },
            }}
          >
            {displayIsAuthenticated ? (
              [
                <MenuItem
                  key="account"
                  onClick={() => {
                    setUserMenuAnchor(null);
                    router.push('/account');
                  }}
                >
                  My Account
                </MenuItem>,
                <MenuItem
                  key="orders"
                  onClick={() => {
                    setUserMenuAnchor(null);
                    router.push('/account/orders');
                  }}
                >
                  My Orders
                </MenuItem>,
                <Divider key="div1" />,
                displayIsAdmin && (
                  <MenuItem
                    key="admin"
                    onClick={() => {
                      setUserMenuAnchor(null);
                      router.push('/admin');
                    }}
                    sx={{ color: 'primary.main', fontWeight: 600 }}
                  >
                    Admin Dashboard
                  </MenuItem>
                ),
                <MenuItem
                  key="logout"
                  onClick={() => {
                    setUserMenuAnchor(null);
                    dispatch(logout());
                  }}
                >
                  Sign Out
                </MenuItem>,
              ]
            ) : (
              <MenuItem
                onClick={() => {
                  setUserMenuAnchor(null);
                  router.push('/login');
                }}
              >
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
            sx={{
              color: 'text.primary',
              minWidth: 44,
              minHeight: 44,
              '&:hover': { color: 'primary.main', backgroundColor: 'blushSurface' },
            }}
          >
            <Badge
              badgeContent={displayWishlistCount}
              color="primary"
              sx={{
                '& .MuiBadge-badge': {
                  fontSize: '0.7rem',
                  height: 18,
                  minWidth: 18,
                },
              }}
            >
              <FavoriteBorderIcon />
            </Badge>
          </IconButton>

          {/* Cart Bag Icon */}
          <IconButton
            aria-label="Shopping Bag"
            onClick={() => dispatch(toggleCartDrawer())}
            sx={{
              color: 'text.primary',
              minWidth: 44,
              minHeight: 44,
              '&:hover': { color: 'primary.main', backgroundColor: 'blushSurface' },
            }}
          >
            <Badge
              badgeContent={displayCartCount}
              color="primary"
              sx={{
                '& .MuiBadge-badge': {
                  fontSize: '0.7rem',
                  height: 18,
                  minWidth: 18,
                },
              }}
            >
              <ShoppingBagOutlinedIcon />
            </Badge>
          </IconButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
});
