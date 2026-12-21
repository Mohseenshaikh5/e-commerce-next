import 'server-only';
import { z } from 'zod';

export const productStatusEnum = z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']);

export const productQuerySchema = z.object({
  category: z.string().optional(),
  concerns: z.string().optional(),
  skinTypes: z.string().optional(),
  minPrice: z.coerce.number().nonnegative().optional(),
  maxPrice: z.coerce.number().nonnegative().optional(),
  rating: z.coerce.number().min(0).max(5).optional(),
  inStockOnly: z.enum(['true', 'false']).optional(),
  onOfferOnly: z.enum(['true', 'false']).optional(),
  search: z.string().optional(),
  sort: z
    .enum(['popularity', 'price-asc', 'price-desc', 'rating', 'newest'])
    .optional(),
  includeInactive: z.enum(['true', 'false']).optional(),
  status: productStatusEnum.optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const createProductSchema = z.object({
  name: z.string().trim().min(2, 'Product name is required'),
  slug: z.string().trim().min(2).optional(),
  sku: z.string().trim().min(2).max(80).optional(),
  brand: z.string().trim().max(80).optional().default('Glow & Co.'),
  category: z.string().trim().min(1, 'Category is required'),
  categorySlug: z.string().trim().optional(),
  subtitle: z.string().trim().optional().default(''),
  shortDescription: z.string().trim().max(260).optional(),
  price: z.coerce.number().positive('Price must be positive').optional(),
  regularPrice: z.coerce.number().positive('Regular price must be positive').optional(),
  salePrice: z.coerce.number().nonnegative().optional().nullable(),
  originalPrice: z.coerce.number().positive().optional().nullable(),
  description: z.string().trim().min(5, 'Description is required'),
  howToUse: z.string().optional(),
  ingredients: z.string().optional(),
  shippingReturns: z.string().optional(),
  badge: z.enum(['Bestseller', 'New', 'Sale']).optional().nullable(),
  image: z.string().optional(),
  images: z.array(z.string().trim().min(1)).optional().default([]),
  imageAssets: z
    .array(
      z.object({
        url: z.string().trim().min(1),
        publicId: z.string().trim().optional().nullable(),
      })
    )
    .optional(),
  tintBg: z.string().optional().default('#F3E1DC'),
  illustrationType: z.string().optional().default('serum'),
  concerns: z.array(z.string()).optional().default([]),
  skinTypes: z.array(z.string()).optional().default([]),
  stockCount: z.coerce.number().int().min(0).optional().default(20),
  weightOrVolume: z.string().optional(),
  isFeatured: z.boolean().optional().default(false),
  isBestseller: z.boolean().optional().default(false),
  isNew: z.boolean().optional().default(true),
  status: productStatusEnum.optional().default('ACTIVE'),
});

export const updateProductSchema = createProductSchema
  .omit({ category: true, name: true, description: true })
  .extend({
    name: z.string().trim().min(2).optional(),
    category: z.string().trim().min(1).optional(),
    description: z.string().trim().min(5).optional(),
  });

export const updateStockSchema = z.object({
  stockCount: z.coerce.number().int().min(0, 'Stock count cannot be negative'),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
