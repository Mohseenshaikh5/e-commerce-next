'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { reviewFormSchema, ReviewFormData } from '../../schemas/reviewSchema';
import { useSubmitReviewMutation } from '../../services/reviewsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

export function useReviewForm(productId: string, productName: string, onClose: () => void) {
  const dispatch = useAppDispatch();
  const [submitReview, { isLoading }] = useSubmitReviewMutation();

  const form = useForm<ReviewFormData>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      rating: 5,
      reviewerName: '',
      title: '',
      comment: '',
    },
  });

  const onSubmit = async (data: ReviewFormData) => {
    try {
      await submitReview({
        productId,
        productName,
        ...data,
      }).unwrap();

      dispatch(
        showNotification({
          message: 'Review submitted for moderation! Thank you for your feedback.',
          severity: 'success',
        })
      );
      form.reset();
      onClose();
    } catch {
      dispatch(
        showNotification({
          message: 'Failed to submit review. Please try again.',
          severity: 'error',
        })
      );
    }
  };

  return {
    form,
    isLoading,
    onSubmit: form.handleSubmit(onSubmit),
  };
}

