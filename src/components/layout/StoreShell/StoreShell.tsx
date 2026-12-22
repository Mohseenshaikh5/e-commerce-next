'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Box } from '@mui/material';
import dynamic from 'next/dynamic';
import { useAppDispatch } from '@/store/hooks';
import { useGetCurrentUserQuery } from '@/store/api/adminApi';
import { setUser } from '@/features/auth';
import { AnnouncementBar } from '../AnnouncementBar';
import { Header } from '../Header';
import { Footer } from '../Footer';
import { GlobalToast } from '@/components/common/GlobalToast';
import { StoreShellProps } from './StoreShell.types';
import { shellRootStyles, mainContentStyles } from './StoreShell.styles';

// Code-split interactive overlays with next/dynamic (loaded on-demand on client)
const CartDrawer = dynamic(
  () => import('@/features/cart/components/CartDrawer').then((m) => m.CartDrawer),
  { ssr: false }
);
const MobileNavDrawer = dynamic(
  () => import('../MobileNavDrawer').then((m) => m.MobileNavDrawer),
  { ssr: false }
);
const SkinQuizModal = dynamic(
  () => import('@/features/home/components/SkinQuizModal').then((m) => m.SkinQuizModal),
  { ssr: false }
);
const MobileBottomNav = dynamic(
  () => import('../MobileBottomNav').then((m) => m.MobileBottomNav),
  { ssr: false }
);
const StorefrontAnalyticsTracker = dynamic(
  () =>
    import('@/features/analytics').then((m) => m.StorefrontAnalyticsTracker),
  { ssr: false }
);

export function StoreShell({ children }: StoreShellProps) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const isAdmin = pathname.startsWith('/admin');
  const { data: sessionUser, isSuccess, isError } = useGetCurrentUserQuery(
    'customer',
    { skip: isAdmin }
  );

  React.useEffect(() => {
    if (isAdmin) return;
    if (isSuccess) {
      dispatch(setUser(sessionUser ?? null));
    } else if (isError) {
      dispatch(setUser(null));
    }
  }, [isAdmin, isSuccess, isError, sessionUser, dispatch]);

  if (isAdmin) {
    return (
      <>
        {children}
        <GlobalToast />
      </>
    );
  }

  return (
    <Box sx={shellRootStyles}>
      <AnnouncementBar />
      <Header />
      <Box component="main" sx={mainContentStyles}>
        {children}
      </Box>
      <Footer />

      {/* Global Interactive Overlays */}
      <CartDrawer />
      <MobileNavDrawer />
      <SkinQuizModal />
      <MobileBottomNav />
      <React.Suspense fallback={null}>
        <StorefrontAnalyticsTracker />
      </React.Suspense>
      <GlobalToast />
    </Box>
  );
}
