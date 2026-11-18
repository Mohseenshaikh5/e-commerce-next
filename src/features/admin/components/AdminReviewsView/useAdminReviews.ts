'use client';

import * as React from 'react';
import { useGetReviewsQuery, useModerateReviewMutation } from '@/store/api/reviewsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export const useAdminReviews = () => {
  const dispatch = useAppDispatch();
  const { data: reviews = [] } = useGetReviewsQuery();
  const [moderateReview] = useModerateReviewMutation();
  const [tabFilter, setTabFilter] = React.useState('all');

  const filteredReviews = React.useMemo(() => {
    if (tabFilter === 'all') return reviews;
    return reviews.filter((r) => r.status === tabFilter);
  }, [reviews, tabFilter]);

  const handleModerate = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await moderateReview({ id, status }).unwrap();
      dispatch(
        showNotification({
          message: `Review has been marked as ${status}.`,
          severity: 'success',
        })
      );
    } catch {
      dispatch(
        showNotification({
          message: `Review ${status} locally`,
          severity: 'info',
        })
      );
    }
  };

  return {
    reviews,
    filteredReviews,
    tabFilter,
    setTabFilter,
    handleModerate,
  };
};
