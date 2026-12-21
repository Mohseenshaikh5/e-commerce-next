import * as React from 'react';
import { HomePageView } from '@/features/home';
import { catalogService } from '@/server/modules/catalog';
import { bannersService } from '@/server/modules/banners';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [bestsellers, banners] = await Promise.all([
    catalogService.getBestsellers(4),
    bannersService.listActiveBanners(),
  ]);

  return <HomePageView bestsellers={bestsellers} banners={banners} />;
}
