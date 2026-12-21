import { Product } from '@/types/product';
import { HeroBanner } from '@/types/banner';

export interface HomePageViewProps {
  bestsellers: Product[];
  banners?: HeroBanner[];
}

