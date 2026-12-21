'use client';

import * as React from 'react';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { PendingReview } from './ReviewModeration.types';

const defaultPendingReviews: PendingReview[] = [
  {
    id: 'rev-4',
    productName: 'Velvet Matte Lipstick',
    rating: 5,
    text: 'Love the texture and feel on lips. Completely lightweight and beautiful satin finish.',
  },
  {
    id: 'rev-5',
    productName: 'Daily Sunscreen SPF 50',
    rating: 4,
    text: 'No white cast at all! Glides on like a dream and absorbs quickly. Does not sting my eyes.',
  },
];

export function useReviewModeration(initialReviews: PendingReview[] = defaultPendingReviews) {
  const dispatch = useAppDispatch();
  const [reviews, setReviews] = React.useState<PendingReview[]>(initialReviews);

  const handleAction = React.useCallback(
    (id: string, action: 'approved' | 'rejected') => {
      setReviews((prev) => prev.filter((r) => r.id !== id));
      dispatch(
        showNotification({
          message: `Review ${action} successfully!`,
          severity: action === 'approved' ? 'success' : 'info',
        })
      );
    },
    [dispatch]
  );

  return {
    reviews,
    handleAction,
  };
}

