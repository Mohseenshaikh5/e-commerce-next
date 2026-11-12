'use client';

import * as React from 'react';
import { usePathname } from 'next/navigation';
import { Box } from '@mui/material';
import { AnnouncementBar } from './AnnouncementBar';
import { Header } from './Header';
import { Footer } from './Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { MobileNavDrawer } from './MobileNavDrawer';
import { SkinQuizModal } from '@/components/home/SkinQuizModal';
import { GlobalToast } from '@/components/common/GlobalToast';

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

