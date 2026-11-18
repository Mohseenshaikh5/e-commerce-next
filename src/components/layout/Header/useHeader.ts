import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCartItemCount } from '@/features/cart/cartSlice';
import { selectWishlistCount } from '@/features/wishlist/wishlistSlice';
import { toggleCartDrawer, toggleMobileNav } from '@/features/ui/uiSlice';
import { selectIsAuthenticated, selectIsAdmin, logout } from '@/features/auth/authSlice';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useDebounce } from '@/hooks/useDebounce';

export function useHeader() {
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

  const handleToggleMobileNav = () => {
    dispatch(toggleMobileNav());
  };

  const handleToggleCartDrawer = () => {
    dispatch(toggleCartDrawer());
  };

  const handleOpenUserMenu = (event: React.MouseEvent<HTMLElement>) => {
    setUserMenuAnchor(event.currentTarget);
  };

  const handleCloseUserMenu = () => {
    setUserMenuAnchor(null);
  };

  const handleNavigateAccount = () => {
    handleCloseUserMenu();
    router.push('/account');
  };

  const handleNavigateOrders = () => {
    handleCloseUserMenu();
    router.push('/account/orders');
  };

  const handleNavigateAdmin = () => {
    handleCloseUserMenu();
    router.push('/admin');
  };

  const handleNavigateLogin = () => {
    handleCloseUserMenu();
    router.push('/login');
  };

  const handleLogout = () => {
    handleCloseUserMenu();
    dispatch(logout());
  };

  return {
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
  };
}

