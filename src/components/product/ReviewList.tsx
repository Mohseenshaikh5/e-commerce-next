'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Button,
  Grid,
  Card,
  CardContent,
  Chip,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Review } from '@/types/user';
import { RatingStars } from '@/components/common/RatingStars';
import { formatDate } from '@/lib/format';

interface ReviewListProps {
  rating: number;
  reviewCount: number;
  reviews: Review[];
  onWriteReview: () => void;
}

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
    <Box sx={{ mt: 8 }}>
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: { xs: 'flex-start', sm: 'center' },
          gap: 2,
          mb: 4,
        }}
      >
        <Box>
          <Typography
            variant="h4"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontSize: { xs: '1.75rem', sm: '2rem' },
              fontWeight: 600,
              mb: 0.5,
            }}
          >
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
          sx={{
            borderRadius: '999px',
            px: 3,
            py: 1,
            fontWeight: 600,
            borderColor: 'divider',
            '&:hover': {
              borderColor: 'text.primary',
              backgroundColor: 'blushSurface',
            },
          }}
        >
          Write a review
        </Button>
      </Box>

      {/* Review Cards Grid */}
      <Grid container spacing={3}>
        {approvedReviews.map((rev) => (
          <Grid item xs={12} md={6} key={rev.id}>
            <Card
              sx={{
                borderRadius: 1,
                border: '1px solid',
                borderColor: 'divider',
                p: { xs: 2.5, sm: 3 },
                height: '100%',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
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

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {rev.reviewerName}
                </Typography>

                {rev.verifiedBuyer && (
                  <Chip
                    icon={<CheckCircleIcon sx={{ fontSize: '14px !important', color: 'success.main' }} />}
                    label="Verified buyer"
                    size="small"
                    sx={{
                      height: 22,
                      fontSize: '0.7rem',
                      backgroundColor: 'rgba(76, 102, 87, 0.08)',
                      color: 'success.main',
                      fontWeight: 600,
                      borderRadius: '999px',
                    }}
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
    </Box>
  );
});

