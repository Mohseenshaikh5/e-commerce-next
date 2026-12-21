import 'server-only';
import { prisma } from '../../db/prisma';

export class SettingsRepository {
  async findOrCreate() {
    const existing = await prisma.storeSettings.findFirst();
    if (existing) return existing;

    return prisma.storeSettings.create({
      data: {
        id: 'default-store-settings',
        name: 'Glow & Co.',
        tagline: 'Skin that glows. Colour that stays.',
        currency: 'INR',
        currencySymbol: '₹',
        codEnabled: true,
        freeShippingThresholdPaise: 99900,
        standardShippingFeePaise: 9900,
        announcementBarText:
          'Free shipping above ₹999 · Cash on delivery available · Easy returns',
        heroHeading: 'Skin that glows.\nColour that stays.',
        welcomeOfferPercent: 20,
      },
    });
  }

  async update(
    id: string,
    data: {
      name?: string;
      tagline?: string;
      codEnabled?: boolean;
      freeShippingThresholdPaise?: number;
      standardShippingFeePaise?: number;
      announcementBarText?: string;
      heroHeading?: string;
      welcomeOfferPercent?: number;
    }
  ) {
    return prisma.storeSettings.update({
      where: { id },
      data,
    });
  }
}

export const settingsRepository = new SettingsRepository();
