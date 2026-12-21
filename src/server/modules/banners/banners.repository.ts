import 'server-only';
import type { HeroBanner as PrismaHeroBanner } from '@prisma/client';
import { prisma } from '../../db/prisma';

export class BannersRepository {
  async findActiveScheduled(now: Date = new Date()): Promise<PrismaHeroBanner[]> {
    return prisma.heroBanner.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startsAt: null }, { startsAt: { lte: now } }] },
          { OR: [{ endsAt: null }, { endsAt: { gte: now } }] },
        ],
      },
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findAll(): Promise<PrismaHeroBanner[]> {
    return prisma.heroBanner.findMany({
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async findById(id: string): Promise<PrismaHeroBanner | null> {
    return prisma.heroBanner.findUnique({ where: { id } });
  }

  async create(data: {
    title: string;
    subtitle: string;
    badgeText?: string | null;
    imageUrl: string;
    ctaText: string;
    ctaUrl: string;
    backTitle?: string | null;
    backDescription?: string | null;
    gradientTheme: string;
    isActive: boolean;
    startsAt?: Date | null;
    endsAt?: Date | null;
    displayOrder: number;
  }): Promise<PrismaHeroBanner> {
    return prisma.heroBanner.create({ data });
  }

  async update(
    id: string,
    data: Partial<{
      title: string;
      subtitle: string;
      badgeText: string | null;
      imageUrl: string;
      ctaText: string;
      ctaUrl: string;
      backTitle: string | null;
      backDescription: string | null;
      gradientTheme: string;
      isActive: boolean;
      startsAt: Date | null;
      endsAt: Date | null;
      displayOrder: number;
    }>
  ): Promise<PrismaHeroBanner> {
    return prisma.heroBanner.update({
      where: { id },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await prisma.heroBanner.delete({ where: { id } });
  }
}

export const bannersRepository = new BannersRepository();
