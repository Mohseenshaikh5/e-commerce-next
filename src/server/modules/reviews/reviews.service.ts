import 'server-only';
import { ReviewStatus } from '@prisma/client';
import type { Review } from '@/types/user';
import { NotFoundError } from '../../lib/errors/AppError';
import { reviewsRepository, ReviewsRepository, ReviewWithProduct } from './reviews.repository';
import { CreateReviewInput } from './reviews.schema';

function mapStatusToDto(status: ReviewStatus): Review['status'] {
  switch (status) {
    case ReviewStatus.APPROVED:
      return 'approved';
    case ReviewStatus.REJECTED:
      return 'rejected';
    default:
      return 'pending';
  }
}

function mapStatusFromDto(status: 'pending' | 'approved' | 'rejected'): ReviewStatus {
  switch (status) {
    case 'approved':
      return ReviewStatus.APPROVED;
    case 'rejected':
      return ReviewStatus.REJECTED;
    default:
      return ReviewStatus.PENDING;
  }
}

function mapReviewToDto(r: ReviewWithProduct): Review {
  return {
    id: r.id,
    productId: r.productId,
    productName: r.product.name,
    reviewerName: r.reviewerName,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    date: r.createdAt.toISOString().split('T')[0],
    verifiedBuyer: r.verifiedBuyer,
    status: mapStatusToDto(r.status),
  };
}

export class ReviewsService {
  constructor(private readonly repository: ReviewsRepository = reviewsRepository) {}

  async listReviews(filters: {
    productId?: string;
    status?: 'pending' | 'approved' | 'rejected';
  }): Promise<Review[]> {
    let resolvedProductId = filters.productId;
    if (filters.productId) {
      const prod = await this.repository.findProductByIdOrSlug(filters.productId);
      if (prod) {
        resolvedProductId = prod.id;
      }
    }

    const rows = await this.repository.findMany({
      productId: resolvedProductId,
      status: filters.status ? mapStatusFromDto(filters.status) : undefined,
    });

    return rows.map(mapReviewToDto);
  }

  async submitReview(input: CreateReviewInput, userId?: string): Promise<Review> {
    const product = await this.repository.findProductByIdOrSlug(input.productId);
    if (!product) {
      throw new NotFoundError('Product not found for review');
    }

    const verifiedBuyer = userId
      ? await this.repository.hasPurchasedProduct(userId, product.id)
      : false;

    const created = await this.repository.create({
      productId: product.id,
      reviewerName: input.reviewerName.trim(),
      rating: input.rating,
      title: input.title.trim(),
      comment: input.comment.trim(),
      userId,
      verifiedBuyer,
    });

    return mapReviewToDto(created);
  }

  async moderateReview(
    id: string,
    status: 'pending' | 'approved' | 'rejected'
  ): Promise<Review> {
    const existing = await this.repository.findById(id);
    if (!existing) {
      throw new NotFoundError(`Review "${id}" not found`);
    }

    const updated = await this.repository.moderateAndSyncProductStats(
      id,
      mapStatusFromDto(status)
    );
    return mapReviewToDto(updated);
  }
}

export const reviewsService = new ReviewsService();
