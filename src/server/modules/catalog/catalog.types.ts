import 'server-only';
import type { Prisma } from '@prisma/client';

export type ProductWithRelations = Prisma.ProductGetPayload<{
  include: {
    category: true;
    images: true;
    variants: {
      include: {
        inventory: true;
      };
    };
  };
}>;

export type CategoryWithCount = Prisma.CategoryGetPayload<{
  include: {
    _count: {
      select: { products: true };
    };
  };
}>;

export interface ProductQueryInput {
  category?: string[];
  concerns?: string[];
  skinTypes?: string[];
  minPrice?: number;
  maxPrice?: number;
  rating?: number;
  inStockOnly?: boolean;
  onOfferOnly?: boolean;
  search?: string;
  sort?: 'popularity' | 'price-asc' | 'price-desc' | 'rating' | 'newest';
  includeInactive?: boolean;
  status?: 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
  page?: number;
  limit?: number;
}
