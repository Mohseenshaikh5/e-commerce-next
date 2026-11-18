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
import { formatDate } from '@/lib/format';
import { AdminReviewsViewProps } from './AdminReviewsView.types';
import { adminReviewsViewStyles as styles } from './AdminReviewsView.styles';
import { useAdminReviews } from './useAdminReviews';

export const AdminReviewsView: React.FC<AdminReviewsViewProps> = () => {
  const { reviews, filteredReviews, tabFilter, setTabFilter, handleModerate } = useAdminReviews();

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

      <Card sx={styles.card}>
        <Tabs
          value={tabFilter}
          onChange={(_, val) => setTabFilter(val)}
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
                    <Button
                      variant="contained"
                      color="secondary"
                      size="small"
                      onClick={() => handleModerate(rev.id, 'approved')}
                      sx={styles.approveBtn}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      size="small"
                      onClick={() => handleModerate(rev.id, 'rejected')}
                      sx={styles.rejectBtn}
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
};
