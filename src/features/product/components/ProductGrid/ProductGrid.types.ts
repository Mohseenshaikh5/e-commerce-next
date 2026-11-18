import { Product } from '@/types/product';

export interface ProductGridProps {
  products: Product[];
  columns?: { xs: number; sm: number; md: number; lg: number };
}

