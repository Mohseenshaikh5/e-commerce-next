import { z } from 'zod';

export {
  contactFormSchema,
  type ContactFormData,
  addressFormSchema,
  type AddressFormData,
  checkoutFormSchema,
  type CheckoutFormData,
} from '@/features/checkout/schemas/checkoutSchema';

export const reviewFormSchema = z.object({
  reviewerName: z.string().min(2, 'Name is required'),
  rating: z.number().min(1, 'Please select a rating').max(5),
  title: z.string().min(3, 'Review title must be at least 3 characters'),
  comment: z.string().min(10, 'Review comment must be at least 10 characters'),
});

export type ReviewFormData = z.infer<typeof reviewFormSchema>;

export const loginFormSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export type LoginFormData = z.infer<typeof loginFormSchema>;

export const adminProductSchema = z.object({
  name: z.string().min(2, 'Product name is required'),
  category: z.string().min(2, 'Category is required'),
  subtitle: z.string().min(2, 'Subtitle/Specification is required'),
  price: z.coerce.number().min(1, 'Price must be greater than 0'),
  originalPrice: z.coerce.number().optional(),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  howToUse: z.string().optional(),
  ingredients: z.string().optional(),
  shippingReturns: z.string().optional(),
  stockCount: z.coerce.number().min(0, 'Stock count cannot be negative'),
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
  concerns: z.array(z.string()).default([]),
  skinTypes: z.array(z.string()).default([]),
});

export type AdminProductFormData = z.infer<typeof adminProductSchema>;

export const adminCouponSchema = z.object({
  code: z.string().min(3, 'Coupon code must be at least 3 characters').toUpperCase(),
  discountPercent: z.coerce.number().min(1).max(100, 'Discount must be between 1 and 100%'),
  minOrderAmount: z.coerce.number().min(0).default(0),
  description: z.string().min(3, 'Description is required'),
  isActive: z.boolean().default(true),
});

export type AdminCouponFormData = z.infer<typeof adminCouponSchema>;

