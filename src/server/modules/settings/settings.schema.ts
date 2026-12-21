import 'server-only';
import { z } from 'zod';

export const updateStoreSettingsSchema = z.object({
  name: z.string().min(1).optional(),
  tagline: z.string().optional(),
  codEnabled: z.boolean().optional(),
  freeShippingThreshold: z.coerce.number().nonnegative().optional(),
  standardShippingFee: z.coerce.number().nonnegative().optional(),
  announcementBarText: z.string().optional(),
  heroHeading: z.string().optional(),
  welcomeOfferPercent: z.coerce.number().int().min(0).max(90).optional(),
});

export type UpdateStoreSettingsInput = z.infer<typeof updateStoreSettingsSchema>;

export interface StoreSettingsDto {
  id: string;
  name: string;
  tagline: string;
  currency: string;
  currencySymbol: string;
  codEnabled: boolean;
  freeShippingThreshold: number;
  standardShippingFee: number;
  announcementBarText: string;
  heroHeading: string;
  welcomeOfferPercent: number;
}
