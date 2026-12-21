'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Grid,
  Chip,
  Tabs,
  Tab,
  LinearProgress,
} from '@mui/material';
import {
  ActionButton,
  EmptyState,
  QueryErrorState,
  TableSkeleton,
} from '@/components/common';
import { RatingStars } from '@/components/common/RatingStars';
import { formatDate } from '@/lib/format';
import { AdminReviewsViewProps } from './AdminReviewsView.types';
import { adminReviewsViewStyles as styles } from './AdminReviewsView.styles';
import { useAdminReviews } from './useAdminReviews';

export const AdminReviewsView: React.FC<AdminReviewsViewProps> = () => {
  const {
    reviews,
    filteredReviews,
    tabFilter,
    setTabFilter,
    handleModerate,
    isLoading,
    isFetching,
    isError,
    refetch,
    moderatingId,
    moderatingStatus,
  } = useAdminReviews();

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Typography variant="h3" component="h1" sx={styles.title}>
          Customer Reviews Moderation
        </Typography>
        <Typography variant="body2" sx={styles.subtitle}>
          Inspect user ratings, customer testimonials, and moderate submissions before public display.
        </Typography>
      </Box>

      {isFetching && !isLoading && (
        <LinearProgress sx={{ mb: 2, borderRadius: 2 }} aria-label="Refreshing reviews" />
      )}

      <Card sx={styles.card}>
        <Tabs
          value={tabFilter}
          onChange={(_, val) => setTabFilter(val)}
          variant="scrollable"
          scrollButtons="auto"
          sx={styles.tabs}
        >
          <Tab label={`All (${reviews.length})`} value="all" sx={styles.tab} />
          <Tab
            label={`Pending (${reviews.filter((r) => r.status === 'pending').length})`}
            value="pending"
            sx={styles.tab}
          />
          <Tab
            label={`Approved (${reviews.filter((r) => r.status === 'approved').length})`}
            value="approved"
            sx={styles.tab}
          />
        </Tabs>

        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : isError ? (
          <QueryErrorState
            title="Unable to load reviews"
            message="Please retry loading customer reviews."
            onRetry={refetch}
          />
        ) : filteredReviews.length === 0 ? (
          <EmptyState
            title="No reviews in this filter"
            description="Customer reviews matching this filter will appear here."
          />
        ) : (
        <Grid container spacing={3}>
          {filteredReviews.map((rev) => (
            <Grid item xs={12} md={6} key={rev.id}>
              <Card sx={styles.reviewCard}>
                <Box>
                  <Box sx={styles.reviewHeader}>
                    <Typography variant="subtitle2" sx={styles.productName}>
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

                  <Box sx={styles.ratingRow}>
                    <RatingStars value={rev.rating} />
                    <Typography variant="caption" sx={styles.reviewMeta}>
                      by {rev.reviewerName} on {formatDate(rev.date)}
                    </Typography>
                  </Box>

                  <Typography variant="body2" sx={styles.reviewTitle}>
                    {rev.title}
                  </Typography>

                  <Typography variant="body2" sx={styles.reviewComment}>
                    &ldquo;{rev.comment}&rdquo;
                  </Typography>
                </Box>

                {rev.status === 'pending' && (
                  <Box sx={styles.actionBox}>
                    <ActionButton
                      variant="contained"
                      color="secondary"
                      size="small"
                      loading={moderatingId === rev.id && moderatingStatus === 'approved'}
                      disabled={moderatingId === rev.id}
                      onClick={() => handleModerate(rev.id, 'approved')}
                      sx={styles.approveBtn}
                    >
                      Approve
                    </ActionButton>
                    <ActionButton
                      variant="outlined"
                      color="error"
                      size="small"
                      loading={moderatingId === rev.id && moderatingStatus === 'rejected'}
                      disabled={moderatingId === rev.id}
                      onClick={() => handleModerate(rev.id, 'rejected')}
                      sx={styles.rejectBtn}
                    >
                      Reject
                    </ActionButton>
                  </Box>
                )}
              </Card>
            </Grid>
          ))}
        </Grid>
        )}
      </Card>
    </Box>
  );
};

