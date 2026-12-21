import * as React from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { selectCartItemCount } from '@/features/cart';
import { selectWishlistCount } from '@/features/wishlist';
import { toggleCartDrawer, toggleMobileNav } from '@/features/ui/uiSlice';
import {
  selectIsAuthenticated,
  useAuth,
  useRequireAuth,
} from '@/features/auth';
import { useGetProductsQuery } from '@/store/api/productsApi';
import { useDebounce } from '@/hooks/useDebounce';

export function useHeader() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { logout } = useAuth();
  const { requireAuth } = useRequireAuth();
  const cartCount = useAppSelector(selectCartItemCount);
  const wishlistCount = useAppSelector(selectWishlistCount);
  const isAuthenticated = useAppSelector(selectIsAuthenticated);

  // Client hydration guard for persisted storage
  const [mounted, setMounted] = React.useState(false);
  React.useEffect(() => {
    setMounted(true);
  }, []);

  const displayCartCount = mounted ? cartCount : 0;
  const displayWishlistCount = mounted ? wishlistCount : 0;
  const displayIsAuthenticated = mounted ? isAuthenticated : false;

  // Search state
  const [searchQuery, setSearchQuery] = React.useState('');
  const [searchFocused, setSearchFocused] = React.useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = React.useState(false);
  const debouncedSearch = useDebounce(searchQuery, 300);

  const { data: searchResults, isFetching: isSearching } = useGetProductsQuery(
    debouncedSearch ? { search: debouncedSearch } : undefined,
    { skip: !debouncedSearch }
  );

  // User menu anchor
  const [userMenuAnchor, setUserMenuAnchor] = React.useState<null | HTMLElement>(null);
  const [isLoggingOut, setIsLoggingOut] = React.useState(false);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSearchFocused(false);
      setMobileSearchOpen(false);
      router.push(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleProductClick = (slug: string) => {
    setSearchFocused(false);
    setMobileSearchOpen(false);
    setSearchQuery('');
    router.push(`/product/${slug}`);
  };

  const handleToggleMobileSearch = () => {
    setMobileSearchOpen((prev) => !prev);
  };

  const handleToggleMobileNav = () => {
    dispatch(toggleMobileNav());
  };

  const handleToggleCartDrawer = () => {
    if (!requireAuth('Please sign in to access your shopping bag.')) {
      return;
    }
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
    router.push('/orders');
  };

  const handleNavigateLogin = () => {
    handleCloseUserMenu();
    router.push('/login');
  };

  const handleNavigateRegister = () => {
    handleCloseUserMenu();
    router.push('/register');
  };

  const handleLogout = async () => {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await logout();
      handleCloseUserMenu();
      router.push('/login');
    } finally {
      setIsLoggingOut(false);
    }
  };

  return {
    displayCartCount,
    displayWishlistCount,
    displayIsAuthenticated,
    isLoggingOut,
    searchQuery,
    setSearchQuery,
    searchFocused,
    setSearchFocused,
    mobileSearchOpen,
    setMobileSearchOpen,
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
  };
}
