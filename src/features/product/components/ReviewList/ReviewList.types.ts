import { Review } from '@/types/user';

export interface ReviewListProps {
  rating: number;
  reviewCount: number;
  reviews: Review[];
  onWriteReview: () => void;
}

