import 'server-only';
import { Prisma, ReviewStatus } from '@prisma/client';
import { prisma } from '../../db/prisma';

export type ReviewWithProduct = Prisma.ReviewGetPayload<{
  include: {
    product: {
      select: { id: true; name: true; slug: true };
    };
  };
}>;

export class ReviewsRepository {
  async findMany(filters: {
    productId?: string;
    status?: ReviewStatus;
  }): Promise<ReviewWithProduct[]> {
    return prisma.review.findMany({
      where: {
        ...(filters.productId ? { productId: filters.productId } : {}),
        ...(filters.status ? { status: filters.status } : {}),
      },
      include: {
        product: {
          select: { id: true, name: true, slug: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findProductByIdOrSlug(productIdOrSlug: string) {
    return prisma.product.findFirst({
      where: {
        deletedAt: null,
        OR: [{ id: productIdOrSlug }, { slug: productIdOrSlug }],
      },
      select: { id: true, name: true },
    });
  }

  async hasPurchasedProduct(userId: string, productId: string): Promise<boolean> {
    const order = await prisma.order.findFirst({
      where: {
        userId,
        deletedAt: null,
        status: { notIn: ['CANCELLED', 'RETURNED'] },
        items: {
          some: {
            variant: {
              productId,
            },
          },
        },
      },
      select: { id: true },
    });
    return Boolean(order);
  }

  async create(data: {
    productId: string;
    reviewerName: string;
    rating: number;
    title: string;
    comment: string;
    userId?: string;
    verifiedBuyer?: boolean;
  }): Promise<ReviewWithProduct> {
    return prisma.review.create({
      data: {
        productId: data.productId,
        userId: data.userId,
        reviewerName: data.reviewerName,
        rating: data.rating,
        title: data.title,
        comment: data.comment,
        verifiedBuyer: data.verifiedBuyer ?? true,
        status: ReviewStatus.PENDING,
      },
      include: {
        product: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
  }

  async findById(id: string): Promise<ReviewWithProduct | null> {
    return prisma.review.findUnique({
      where: { id },
      include: {
        product: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
  }

  async moderateAndSyncProductStats(
    id: string,
    status: ReviewStatus
  ): Promise<ReviewWithProduct> {
    return prisma.$transaction(async (tx) => {
      const updated = await tx.review.update({
        where: { id },
        data: { status },
        include: {
          product: {
            select: { id: true, name: true, slug: true },
          },
        },
      });

      const stats = await tx.review.aggregate({
        where: {
          productId: updated.productId,
          status: ReviewStatus.APPROVED,
        },
        _avg: { rating: true },
        _count: { rating: true },
      });

      if (stats._count.rating > 0) {
        await tx.product.update({
          where: { id: updated.productId },
          data: {
            rating: Number((stats._avg.rating || 0).toFixed(1)),
            reviewCount: stats._count.rating,
          },
        });
      }

      return updated;
    });
  }
}

export const reviewsRepository = new ReviewsRepository();
