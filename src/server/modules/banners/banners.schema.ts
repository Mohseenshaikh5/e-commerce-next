import 'server-only';
import { z } from 'zod';

export const bannerThemes = [
  'rose',
  'peach',
  'berry',
  'lavender',
  'emerald',
] as const;

const optionalDateField = z
  .string()
  .optional()
  .nullable()
  .transform((val) => {
    if (!val || !val.trim()) return null;
    const d = new Date(val);
    return Number.isNaN(d.getTime()) ? null : d;
  });

export const baseBannerSchema = z.object({
  title: z.string().trim().min(2, 'Banner title is required').max(140),
  subtitle: z.string().trim().min(2, 'Banner subtitle is required').max(320),
  badgeText: z.string().trim().max(80).optional().nullable(),
  imageUrl: z.string().trim().min(1, 'Banner image URL is required'),
  ctaText: z.string().trim().min(1, 'CTA text is required').max(40).default('Shop Now'),
  ctaUrl: z.string().trim().min(1, 'CTA URL is required').default('/shop'),
  backTitle: z.string().trim().max(120).optional().nullable(),
  backDescription: z.string().trim().max(320).optional().nullable(),
  gradientTheme: z.enum(bannerThemes).default('rose'),
  isActive: z.boolean().default(true),
  startsAt: optionalDateField,
  endsAt: optionalDateField,
  displayOrder: z.coerce.number().int().min(0).max(999).default(0),
});

export const createBannerSchema = baseBannerSchema.refine(
  (data) => !data.startsAt || !data.endsAt || data.startsAt <= data.endsAt,
  {
    message: 'End date must be on or after the start date',
    path: ['endsAt'],
  }
);

export const updateBannerSchema = baseBannerSchema
  .partial()
  .refine(
    (data) => !data.startsAt || !data.endsAt || data.startsAt <= data.endsAt,
    {
      message: 'End date must be on or after the start date',
      path: ['endsAt'],
    }
  );

export type CreateBannerInput = z.infer<typeof createBannerSchema>;
export type UpdateBannerInput = z.infer<typeof updateBannerSchema>;
