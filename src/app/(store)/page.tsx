import * as React from 'react';
import { unstable_cache } from 'next/cache';
import { HomePageView } from '@/features/home';
import { catalogService } from '@/server/modules/catalog';
import { bannersService } from '@/server/modules/banners';

export const dynamic = 'force-dynamic';

const getCachedHomeData = unstable_cache(
  async () => {
    const [bestsellers, banners] = await Promise.all([
      catalogService.getBestsellers(4),
      bannersService.listActiveBanners(),
    ]);
    return { bestsellers, banners };
  },
  ['store-home-data'],
  { revalidate: 60, tags: ['store-home'] }
);

export default async function HomePage() {
  const { bestsellers, banners } = await getCachedHomeData();

  return <HomePageView bestsellers={bestsellers} banners={banners} />;
}
