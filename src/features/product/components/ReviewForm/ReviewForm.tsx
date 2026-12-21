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
} from '@mui/material';
import { Controller } from 'react-hook-form';
import { ActionButton } from '@/components/common';
import { ReviewFormProps } from './ReviewForm.types';
import { useReviewForm } from './useReviewForm';
import {
  dialogPaperStyles,
  titleStyles,
  contentStyles,
  actionsStyles,
  submitButtonStyles,
} from './ReviewForm.styles';

export function ReviewForm({
  open,
  onClose,
  productId,
  productName,
}: ReviewFormProps) {
  const { form, isLoading, onSubmit } = useReviewForm(productId, productName, onClose);
  const { control, formState: { errors } } = form;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: dialogPaperStyles,
      }}
    >
      <DialogTitle sx={titleStyles}>
        Write a review for {productName}
      </DialogTitle>

      <Box component="form" onSubmit={onSubmit}>
        <DialogContent sx={contentStyles}>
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

        <DialogActions sx={actionsStyles}>
          <Button onClick={onClose} variant="outlined" color="inherit" disabled={isLoading}>
            Cancel
          </Button>
          <ActionButton
            type="submit"
            variant="contained"
            color="primary"
            loading={isLoading}
            spinnerSize={18}
            sx={submitButtonStyles}
          >
            Submit review
          </ActionButton>
        </DialogActions>
      </Box>
    </Dialog>
  );
}

