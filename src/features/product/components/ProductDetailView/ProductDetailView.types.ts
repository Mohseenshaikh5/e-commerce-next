import { Product } from '@/types/product';
import { Review } from '@/types/user';

export interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  initialReviews: Review[];
}

