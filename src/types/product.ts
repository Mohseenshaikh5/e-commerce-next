export type ProductBadge = 'Bestseller' | 'New' | 'Sale';

export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';

export type ProductIllustrationType =
  | 'lipstick'
  | 'serum'
  | 'cream'
  | 'sunscreen'
  | 'blush'
  | 'cleanser'
  | 'perfume'
  | 'haircare'
  | 'default';

export interface Shade {
  id: string;
  name: string;
  hex: string;
  inStock?: boolean;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  tintBg: string;
  illustrationType: ProductIllustrationType;
  productCount: number;
}

export interface ProductImageAsset {
  id?: string;
  url: string;
  publicId?: string | null;
}

export interface Product {
  id: string;
  slug: string;
  sku?: string;
  brand?: string;
  name: string;
  category: string;
  categorySlug: string;
  subtitle: string;
  shortDescription?: string;
  price: number;
  originalPrice?: number;
  regularPrice?: number;
  salePrice?: number | null;
  discountPercent?: number;
  description: string;
  howToUse?: string;
  ingredients?: string;
  shippingReturns?: string;
  rating: number;
  reviewCount: number;
  badge?: ProductBadge;
  image?: string;
  images?: string[];
  imageAssets?: ProductImageAsset[];
  tintBg: string;
  illustrationType: ProductIllustrationType;
  shades?: Shade[];
  concerns: string[];
  skinTypes: string[];
  inStock: boolean;
  stockCount: number;
  onOffer: boolean;
  isFeatured?: boolean;
  isBestseller?: boolean;
  isNew?: boolean;
  status?: ProductStatus;
  weightOrVolume?: string;
}

export type SortOption =
  | 'popularity'
  | 'price-asc'
  | 'price-desc'
  | 'rating'
  | 'newest';

export interface ProductFilters {
  category?: string[];
  concerns?: string[];
  skinTypes?: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  inStockOnly?: boolean;
  onOfferOnly?: boolean;
  search?: string;
  sort?: SortOption;
  includeInactive?: boolean;
  status?: ProductStatus;
  page?: number;
  limit?: number;
}

