'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Box } from '@mui/material';
import dynamic from 'next/dynamic';
import { AnnouncementBar } from './AnnouncementBar';
import { Header } from './Header';
import { Footer } from './Footer';
import { GlobalToast } from '@/components/common/GlobalToast';

// Code-split interactive overlays with next/dynamic (loaded on-demand on client)
const CartDrawer = dynamic(
  () => import('@/components/cart/CartDrawer').then((m) => m.CartDrawer),
  { ssr: false }
);
const MobileNavDrawer = dynamic(
  () => import('./MobileNavDrawer').then((m) => m.MobileNavDrawer),
  { ssr: false }
);
const SkinQuizModal = dynamic(
  () => import('@/components/home/SkinQuizModal').then((m) => m.SkinQuizModal),
  { ssr: false }
);

export function StoreShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith('/admin');

  if (isAdmin) {
    return (
      <>
        {children}
        <GlobalToast />
      </>
    );
  }

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        backgroundColor: 'background.default',
      }}
    >
      <AnnouncementBar />
      <Header />
      <Box component="main" sx={{ flexGrow: 1 }}>
        {children}
      </Box>
      <Footer />

      {/* Global Interactive Overlays */}
      <CartDrawer />
      <MobileNavDrawer />
      <SkinQuizModal />
      <GlobalToast />
    </Box>
  );
}

