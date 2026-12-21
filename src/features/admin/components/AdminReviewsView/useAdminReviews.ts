'use client';

import * as React from 'react';
import { useGetReviewsQuery, useModerateReviewMutation } from '@/store/api/reviewsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export const useAdminReviews = () => {
  const dispatch = useAppDispatch();
  const { data: reviews = [], isLoading, isFetching, isError, refetch } = useGetReviewsQuery();
  const [moderateReview] = useModerateReviewMutation();
  const [tabFilter, setTabFilter] = React.useState('all');
  const [moderatingAction, setModeratingAction] = React.useState<{
    id: string;
    status: 'approved' | 'rejected';
  } | null>(null);

  const filteredReviews = React.useMemo(() => {
    if (tabFilter === 'all') return reviews;
    return reviews.filter((r) => r.status === tabFilter);
  }, [reviews, tabFilter]);

  const handleModerate = async (id: string, status: 'approved' | 'rejected') => {
    if (moderatingAction?.id === id) return;
    setModeratingAction({ id, status });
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
          message: 'Failed to update review moderation status. Please try again.',
          severity: 'error',
        })
      );
    } finally {
      setModeratingAction(null);
    }
  };

  return {
    reviews,
    filteredReviews,
    tabFilter,
    setTabFilter,
    handleModerate,
    isLoading,
    isFetching,
    isError,
    refetch,
    moderatingId: moderatingAction?.id ?? null,
    moderatingStatus: moderatingAction?.status ?? null,
  };
};

