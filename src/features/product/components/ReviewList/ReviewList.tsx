'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  Chip,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RateReviewOutlinedIcon from '@mui/icons-material/RateReviewOutlined';
import { EmptyState, RatingStars } from '@/components/common';
import { formatDate } from '@/lib/format';
import { ReviewListProps } from './ReviewList.types';
import {
  containerStyles,
  headerRowStyles,
  titleStyles,
  writeReviewButtonStyles,
  reviewCardStyles,
  verifiedChipStyles,
} from './ReviewList.styles';

export const ReviewList = React.memo(function ReviewList({
  rating,
  reviewCount,
  reviews,
  onWriteReview,
}: ReviewListProps) {
  const approvedReviews = React.useMemo(
    () => reviews.filter((r) => r.status === 'approved'),
    [reviews]
  );

  return (
    <Box sx={containerStyles}>
      {/* Header */}
      <Box sx={headerRowStyles}>
        <Box>
          <Typography variant="h4" sx={titleStyles}>
            Customer reviews
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {rating.toFixed(1)} out of 5 · based on {reviewCount} reviews
          </Typography>
        </Box>

        <Button
          variant="outlined"
          color="secondary"
          onClick={onWriteReview}
          sx={writeReviewButtonStyles}
        >
          Write a review
        </Button>
      </Box>

      {/* Review Cards Grid or Empty State */}
      {approvedReviews.length > 0 ? (
        <Grid container spacing={3}>
          {approvedReviews.map((rev) => (
            <Grid item xs={12} md={6} key={rev.id}>
              <Card sx={reviewCardStyles}>
                <Box>
                  <RatingStars value={rev.rating} sx={{ mb: 1.5 }} />

                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 700,
                      fontSize: '1rem',
                      mb: 1,
                      color: 'text.primary',
                    }}
                  >
                    {rev.title}
                  </Typography>

                  <Typography
                    variant="body2"
                    sx={{
                      color: 'text.secondary',
                      lineHeight: 1.6,
                      mb: 2.5,
                    }}
                  >
                    {rev.comment}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary' }}>
                    {rev.reviewerName}
                  </Typography>

                  {rev.verifiedBuyer && (
                    <Chip
                      icon={<CheckCircleIcon sx={{ fontSize: '14px !important', color: 'success.main' }} />}
                      label="Verified buyer"
                      size="small"
                      sx={verifiedChipStyles}
                    />
                  )}

                  <Typography variant="caption" sx={{ color: 'text.secondary', ml: 'auto' }}>
                    {formatDate(rev.date)}
                  </Typography>
                </Box>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <EmptyState
          title="No reviews yet"
          description="Be the first to share how this formula works for your routine."
          icon={<RateReviewOutlinedIcon sx={{ fontSize: 32 }} />}
          actionText="Write the first review"
          onAction={onWriteReview}
        />
      )}
    </Box>
  );
});

