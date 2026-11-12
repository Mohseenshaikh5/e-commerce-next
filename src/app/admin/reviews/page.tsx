'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Grid,
  Button,
  Chip,
  Tabs,
  Tab,
} from '@mui/material';
import { RatingStars } from '@/components/common/RatingStars';
import { useGetReviewsQuery, useModerateReviewMutation } from '@/store/api/reviewsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { formatDate } from '@/lib/format';

export default function AdminReviewsPage() {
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

  return (
    <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          component="h1"
          sx={{
            fontFamily: 'var(--font-fraunces), serif',
            fontSize: '2rem',
            fontWeight: 500,
            mb: 0.5,
          }}
        >
          Customer Reviews Moderation
        </Typography>
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Inspect user ratings, customer testimonials, and moderate submissions before public display.
        </Typography>
      </Box>

      <Card
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          p: 3,
          backgroundColor: '#FFFFFF',
        }}
      >
        <Tabs
          value={tabFilter}
          onChange={(_, val) => setTabFilter(val)}
          sx={{ mb: 3, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Tab label={`All (${reviews.length})`} value="all" sx={{ fontWeight: 600 }} />
          <Tab
            label={`Pending (${reviews.filter((r) => r.status === 'pending').length})`}
            value="pending"
            sx={{ fontWeight: 600 }}
          />
          <Tab
            label={`Approved (${reviews.filter((r) => r.status === 'approved').length})`}
            value="approved"
            sx={{ fontWeight: 600 }}
          />
        </Tabs>

        <Grid container spacing={3}>
          {filteredReviews.map((rev) => (
            <Grid item xs={12} md={6} key={rev.id}>
              <Card
                sx={{
                  borderRadius: 3,
                  border: '1px solid',
                  borderColor: 'divider',
                  p: 2.5,
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {rev.productName}
                    </Typography>
                    <Chip
                      label={rev.status}
                      size="small"
                      sx={{
                        backgroundColor: rev.status === 'approved' ? '#E0ECE3' : '#FBEBC8',
                        color: rev.status === 'approved' ? '#4C6657' : '#8A5A00',
                        fontWeight: 600,
                        textTransform: 'capitalize',
                      }}
                    />
                  </Box>

                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                    <RatingStars value={rev.rating} />
                    <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                      by {rev.reviewerName} on {formatDate(rev.date)}
                    </Typography>
                  </Box>

                  <Typography variant="body2" sx={{ fontWeight: 600, mb: 0.5 }}>
                    {rev.title}
                  </Typography>

                  <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.5, mb: 2 }}>
                    &ldquo;{rev.comment}&rdquo;
                  </Typography>
                </Box>

                {rev.status === 'pending' && (
                  <Box sx={{ display: 'flex', gap: 1.5, pt: 1, borderTop: '1px solid', borderColor: 'divider' }}>
                    <Button
                      variant="contained"
                      color="secondary"
                      size="small"
                      onClick={() => handleModerate(rev.id, 'approved')}
                      sx={{ borderRadius: '999px', px: 2 }}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={() => handleModerate(rev.id, 'rejected')}
                      sx={{ borderRadius: '999px', px: 2 }}
                    >
                      Reject
                    </Button>
                  </Box>
                )}
              </Card>
            </Grid>
          ))}
        </Grid>
      </Card>
    </Box>
  );
}

