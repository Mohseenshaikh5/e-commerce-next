import { z } from 'zod';

export const adminProductSchema = z
  .object({
    name: z.string().trim().min(2, 'Product name is required'),
    slug: z.string().trim().optional().default(''),
    sku: z.string().trim().min(2, 'SKU is required').max(80),
    category: z.string().trim().min(2, 'Category is required'),
    brand: z.string().trim().min(1, 'Brand is required').max(80),
    subtitle: z.string().trim().min(2, 'Short description is required'),
    regularPrice: z.coerce.number().min(1, 'Regular price must be greater than 0'),
    salePrice: z.union([z.coerce.number().min(0), z.literal('')]).optional(),
    description: z.string().trim().min(10, 'Full description must be at least 10 characters'),
    howToUse: z.string().optional().default(''),
    ingredients: z.string().optional().default(''),
    shippingReturns: z.string().optional().default(''),
    stockCount: z.coerce.number().int().min(0, 'Stock quantity cannot be negative'),
    images: z.array(z.string()).default([]),
    imageAssets: z
      .array(
        z.object({
          url: z.string(),
          publicId: z.string().nullable().optional(),
        })
      )
      .default([]),
    illustrationType: z.enum([
      'lipstick',
      'serum',
      'cream',
      'sunscreen',
      'blush',
      'cleanser',
      'perfume',
      'haircare',
      'default',
    ]),
    tintBg: z.string().min(4, 'Tint background color is required'),
    badge: z.enum(['Bestseller', 'New', 'Sale', '']).optional(),
    isFeatured: z.boolean().default(false),
    isBestseller: z.boolean().default(false),
    isNew: z.boolean().default(true),
    status: z.enum(['ACTIVE', 'DRAFT', 'ARCHIVED']).default('ACTIVE'),
    concerns: z.array(z.string()).default([]),
    skinTypes: z.array(z.string()).default([]),
  })
  .refine(
    (data) => {
      if (data.salePrice === '' || data.salePrice === undefined || Number(data.salePrice) === 0) {
        return true;
      }
      return Number(data.salePrice) < data.regularPrice;
    },
    {
      message: 'Sale price must be lower than regular price',
      path: ['salePrice'],
    }
  );

export type AdminProductFormData = z.infer<typeof adminProductSchema>;

