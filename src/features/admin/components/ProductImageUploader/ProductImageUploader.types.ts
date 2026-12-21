import { ProductImageAsset } from '@/types/product';

export interface ProductImageUploaderProps {
  images: ProductImageAsset[];
  onChange: (nextImages: ProductImageAsset[]) => void;
  persistedPublicIds?: string[];
  maxFiles?: number;
}
