import * as React from 'react';
import { AdminShell } from '@/components/layout/AdminSidebar';

export const metadata = {
  title: 'Store Admin | Glow',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AdminShell>{children}</AdminShell>;
}
