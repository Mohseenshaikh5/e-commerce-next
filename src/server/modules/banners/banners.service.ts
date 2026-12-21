import 'server-only';
import type { HeroBanner as PrismaHeroBanner } from '@prisma/client';
import type { BannerGradientTheme, HeroBanner } from '@/types/banner';
import { NotFoundError } from '../../lib/errors/AppError';
import { bannersRepository, BannersRepository } from './banners.repository';
import { CreateBannerInput, UpdateBannerInput } from './banners.schema';

function mapBannerToDto(row: PrismaHeroBanner): HeroBanner {
  return {
    id: row.id,
    title: row.title,
    subtitle: row.subtitle,
    badgeText: row.badgeText || undefined,
    imageUrl: row.imageUrl,
    ctaText: row.ctaText,
    ctaUrl: row.ctaUrl,
    backTitle: row.backTitle || undefined,
    backDescription: row.backDescription || undefined,
    gradientTheme: (row.gradientTheme as BannerGradientTheme) || 'rose',
    isActive: row.isActive,
    startsAt: row.startsAt ? row.startsAt.toISOString() : null,
    endsAt: row.endsAt ? row.endsAt.toISOString() : null,
    displayOrder: row.displayOrder,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

export class BannersService {
  constructor(private readonly repository: BannersRepository = bannersRepository) {}

  async listActiveBanners(): Promise<HeroBanner[]> {
    const rows = await this.repository.findActiveScheduled(new Date());
    return rows.map(mapBannerToDto);
  }

  async listAllBanners(): Promise<HeroBanner[]> {
    const rows = await this.repository.findAll();
    return rows.map(mapBannerToDto);
  }

  async createBanner(input: CreateBannerInput): Promise<HeroBanner> {
    const created = await this.repository.create({
      title: input.title,
      subtitle: input.subtitle,
      badgeText: input.badgeText || null,
      imageUrl: input.imageUrl,
      ctaText: input.ctaText,
      ctaUrl: input.ctaUrl,
      backTitle: input.backTitle || null,
      backDescription: input.backDescription || null,
      gradientTheme: input.gradientTheme,
      isActive: input.isActive,
      startsAt: input.startsAt ?? null,
      endsAt: input.endsAt ?? null,
      displayOrder: input.displayOrder,
    });
    return mapBannerToDto(created);
  }

  async updateBanner(id: string, input: UpdateBannerInput): Promise<HeroBanner> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError('Banner not found');
    }

    const updated = await this.repository.update(id, {
      ...(input.title !== undefined && { title: input.title }),
      ...(input.subtitle !== undefined && { subtitle: input.subtitle }),
      ...(input.badgeText !== undefined && { badgeText: input.badgeText || null }),
      ...(input.imageUrl !== undefined && { imageUrl: input.imageUrl }),
      ...(input.ctaText !== undefined && { ctaText: input.ctaText }),
      ...(input.ctaUrl !== undefined && { ctaUrl: input.ctaUrl }),
      ...(input.backTitle !== undefined && { backTitle: input.backTitle || null }),
      ...(input.backDescription !== undefined && { backDescription: input.backDescription || null }),
      ...(input.gradientTheme !== undefined && { gradientTheme: input.gradientTheme }),
      ...(input.isActive !== undefined && { isActive: input.isActive }),
      ...(input.startsAt !== undefined && { startsAt: input.startsAt ?? null }),
      ...(input.endsAt !== undefined && { endsAt: input.endsAt ?? null }),
      ...(input.displayOrder !== undefined && { displayOrder: input.displayOrder }),
    });

    return mapBannerToDto(updated);
  }

  async deleteBanner(id: string): Promise<{ deleted: boolean; id: string }> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError('Banner not found');
    }
    await this.repository.delete(id);
    return { deleted: true, id };
  }
}

export const bannersService = new BannersService();
