'use client';

import * as React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography,
  Rating,
  CircularProgress,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { reviewFormSchema, ReviewFormData } from '@/lib/validators';
import { useSubmitReviewMutation } from '@/store/api/reviewsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

interface ReviewFormProps {
  open: boolean;
  onClose: () => void;
  productId: string;
  productName: string;
}

export function ReviewForm({
  open,
  onClose,
  productId,
  productName,
}: ReviewFormProps) {
  const dispatch = useAppDispatch();
  const [submitReview, { isLoading }] = useSubmitReviewMutation();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ReviewFormData>({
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
      reset();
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

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: 4,
          p: { xs: 1, sm: 2 },
        },
      }}
    >
      <DialogTitle sx={{ fontFamily: 'var(--font-fraunces), serif', fontWeight: 600 }}>
        Write a review for {productName}
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit(onSubmit)}>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Rating */}
          <Box>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 500 }}>
              Your rating *
            </Typography>
            <Controller
              name="rating"
              control={control}
              render={({ field }) => (
                <Rating
                  value={field.value}
                  onChange={(_, val) => field.onChange(val || 5)}
                  size="large"
                />
              )}
            />
          </Box>

          {/* Name */}
          <Controller
            name="reviewerName"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Your Name *"
                error={!!errors.reviewerName}
                helperText={errors.reviewerName?.message}
                fullWidth
              />
            )}
          />

          {/* Title */}
          <Controller
            name="title"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Review Title *"
                placeholder="e.g. Holy grail nude shade!"
                error={!!errors.title}
                helperText={errors.title?.message}
                fullWidth
              />
            )}
          />

          {/* Comment */}
          <Controller
            name="comment"
            control={control}
            render={({ field }) => (
              <TextField
                {...field}
                label="Your Review *"
                multiline
                rows={4}
                placeholder="Tell us what you loved about this product, texture, finish..."
                error={!!errors.comment}
                helperText={errors.comment?.message}
                fullWidth
              />
            )}
          />
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} variant="outlined" color="inherit">
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            color="primary"
            disabled={isLoading}
            sx={{ px: 3 }}
          >
            {isLoading ? <CircularProgress size={20} /> : 'Submit review'}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

