'use client';

import * as React from 'react';
import { Card, Box, Typography, Button } from '@mui/material';
import { RatingStars } from '@/components/common/RatingStars';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';

interface PendingReview {
  id: string;
  productName: string;
  rating: number;
  text: string;
}

const initialPendingReviews: PendingReview[] = [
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

export function ReviewModeration() {
  const dispatch = useAppDispatch();
  const [reviews, setReviews] = React.useState<PendingReview[]>(initialPendingReviews);

  const handleAction = (id: string, action: 'approved' | 'rejected') => {
    setReviews((prev) => prev.filter((r) => r.id !== id));
    dispatch(
      showNotification({
        message: `Review ${action} successfully!`,
        severity: action === 'approved' ? 'success' : 'info',
      })
    );
  };

  return (
    <Card
      sx={{
        borderRadius: '24px',
        border: '1px solid',
        borderColor: 'divider',
        backgroundColor: '#FFFFFF',
        p: { xs: 2.5, sm: 3.5 },
        height: '100%',
      }}
    >
      <Typography
        variant="h5"
        sx={{
          fontFamily: 'var(--font-fraunces), serif',
          fontWeight: 600,
          fontSize: '1.25rem',
          mb: 3,
        }}
      >
        Reviews to approve
      </Typography>

      {reviews.length > 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {reviews.map((rev) => (
            <Box
              key={rev.id}
              sx={{
                pb: 2.5,
                borderBottom: '1px solid',
                borderColor: 'divider',
                '&:last-child': { borderBottom: 0, pb: 0 },
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  mb: 1,
                }}
              >
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: 'text.primary' }}>
                  {rev.productName}
                </Typography>
                <RatingStars value={rev.rating} />
              </Box>

              <Typography
                variant="body2"
                sx={{
                  color: 'text.secondary',
                  fontSize: '0.875rem',
                  lineHeight: 1.5,
                  mb: 2,
                }}
              >
                &ldquo;{rev.text}&rdquo;
              </Typography>

              <Box sx={{ display: 'flex', gap: 1.5 }}>
                <Button
                  variant="contained"
                  color="secondary"
                  size="small"
                  onClick={() => handleAction(rev.id, 'approved')}
                  sx={{
                    borderRadius: '999px',
                    backgroundColor: '#2A1E1E',
                    color: '#FFFFFF',
                    px: 2.5,
                    py: 0.5,
                    fontSize: '0.8125rem',
                    '&:hover': { backgroundColor: '#3D2D2D' },
                  }}
                >
                  Approve
                </Button>

                <Button
                  variant="outlined"
                  color="secondary"
                  size="small"
                  onClick={() => handleAction(rev.id, 'rejected')}
                  sx={{
                    borderRadius: '999px',
                    borderColor: 'divider',
                    color: 'text.primary',
                    px: 2.5,
                    py: 0.5,
                    fontSize: '0.8125rem',
                  }}
                >
                  Reject
                </Button>
              </Box>
            </Box>
          ))}
        </Box>
      ) : (
        <Box sx={{ py: 4, textAlign: 'center' }}>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            All customer reviews are up to date!
          </Typography>
        </Box>
      )}
    </Card>
  );
}

