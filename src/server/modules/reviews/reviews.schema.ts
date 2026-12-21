import 'server-only';
import { z } from 'zod';

export const reviewQuerySchema = z.object({
  productId: z.string().optional(),
  status: z.enum(['pending', 'approved', 'rejected']).optional(),
});

export const createReviewSchema = z.object({
  productId: z.string().min(1, 'Product ID is required'),
  productName: z.string().optional(),
  reviewerName: z.string().min(2, 'Name is required'),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().min(2, 'Review title is required'),
  comment: z.string().min(5, 'Review comment is required'),
});

export const moderateReviewSchema = z.object({
  status: z.enum(['approved', 'rejected', 'pending']),
});

export type CreateReviewInput = z.infer<typeof createReviewSchema>;
