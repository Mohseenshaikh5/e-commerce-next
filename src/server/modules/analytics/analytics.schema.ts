import 'server-only';
import { z } from 'zod';

export const trackPageViewSchema = z.object({
  path: z.string().trim().min(1, 'Path is required').max(500),
  referrer: z.string().trim().max(1000).nullable().optional(),
  utmSource: z.string().trim().max(100).nullable().optional(),
  utmMedium: z.string().trim().max(100).nullable().optional(),
  utmCampaign: z.string().trim().max(120).nullable().optional(),
  productSlug: z.string().trim().max(160).nullable().optional(),
  productId: z.string().trim().max(100).nullable().optional(),
  viewportWidth: z.number().int().min(200).max(8000).optional(),
  heartbeat: z.boolean().optional(),
});

export const analyticsDatePresetSchema = z.enum([
  'today',
  'yesterday',
  '7d',
  '30d',
  '90d',
  'this_month',
  'last_month',
  'custom',
]);

export const analyticsFilterQuerySchema = z.object({
  preset: analyticsDatePresetSchema.default('7d'),
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid startDate format (YYYY-MM-DD)')
    .optional(),
  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Invalid endDate format (YYYY-MM-DD)')
    .optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const analyticsCleanupSchema = z.object({
  retentionDays: z.coerce.number().int().min(30).max(365).default(90),
});

export type TrackPageViewInput = z.infer<typeof trackPageViewSchema>;
export type AnalyticsFilterQuery = z.infer<typeof analyticsFilterQuerySchema>;
export type AnalyticsCleanupInput = z.infer<typeof analyticsCleanupSchema>;
