import 'server-only';
import { settingsRepository, SettingsRepository } from './settings.repository';
import { StoreSettingsDto, UpdateStoreSettingsInput } from './settings.schema';

export class SettingsService {
  constructor(private readonly repository: SettingsRepository = settingsRepository) {}

  async getSettings(): Promise<StoreSettingsDto> {
    const s = await this.repository.findOrCreate();
    return {
      id: s.id,
      name: s.name,
      tagline: s.tagline || '',
      currency: s.currency,
      currencySymbol: s.currencySymbol,
      codEnabled: s.codEnabled,
      freeShippingThreshold: Math.round(s.freeShippingThresholdPaise / 100),
      standardShippingFee: Math.round(s.standardShippingFeePaise / 100),
      announcementBarText: s.announcementBarText || '',
      heroHeading: s.heroHeading,
      welcomeOfferPercent: s.welcomeOfferPercent,
    };
  }

  async updateSettings(input: UpdateStoreSettingsInput): Promise<StoreSettingsDto> {
    const current = await this.repository.findOrCreate();

    const updated = await this.repository.update(current.id, {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.tagline !== undefined ? { tagline: input.tagline } : {}),
      ...(input.codEnabled !== undefined ? { codEnabled: input.codEnabled } : {}),
      ...(input.freeShippingThreshold !== undefined
        ? { freeShippingThresholdPaise: Math.round(input.freeShippingThreshold * 100) }
        : {}),
      ...(input.standardShippingFee !== undefined
        ? { standardShippingFeePaise: Math.round(input.standardShippingFee * 100) }
        : {}),
      ...(input.announcementBarText !== undefined
        ? { announcementBarText: input.announcementBarText }
        : {}),
      ...(input.heroHeading !== undefined ? { heroHeading: input.heroHeading } : {}),
      ...(input.welcomeOfferPercent !== undefined
        ? { welcomeOfferPercent: input.welcomeOfferPercent }
        : {}),
    });

    return {
      id: updated.id,
      name: updated.name,
      tagline: updated.tagline || '',
      currency: updated.currency,
      currencySymbol: updated.currencySymbol,
      codEnabled: updated.codEnabled,
      freeShippingThreshold: Math.round(updated.freeShippingThresholdPaise / 100),
      standardShippingFee: Math.round(updated.standardShippingFeePaise / 100),
      announcementBarText: updated.announcementBarText || '',
      heroHeading: updated.heroHeading,
      welcomeOfferPercent: updated.welcomeOfferPercent,
    };
  }
}

export const settingsService = new SettingsService();
