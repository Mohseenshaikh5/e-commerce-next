import * as React from 'react';
import { AdminEditProductView } from '@/features/admin';

export const metadata = {
  title: 'Edit Product | Glow Admin',
};

export default function AdminEditProductPage({
  params,
}: {
  params: { slug: string };
}) {
  return <AdminEditProductView slug={decodeURIComponent(params.slug)} />;
}
