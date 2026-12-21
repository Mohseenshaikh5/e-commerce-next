'use client';

import * as React from 'react';
import { Card, Box, Typography } from '@mui/material';
import { ActionButton } from '@/components/common';
import { RatingStars } from '@/components/common/RatingStars';
import { ReviewModerationProps } from './ReviewModeration.types';
import { useReviewModeration } from './useReviewModeration';
import {
  moderationCardSx,
  titleSx,
  reviewItemSx,
  productHeaderSx,
  commentTextSx,
  actionButtonsSx,
  approveBtnSx,
  rejectBtnSx,
} from './ReviewModeration.styles';

export const ReviewModeration = React.memo(function ReviewModeration({
  initialReviews,
  sx,
}: ReviewModerationProps) {
  const { reviews, handleAction, pendingAction } = useReviewModeration(initialReviews);

  return (
    <Card sx={[moderationCardSx, ...(Array.isArray(sx) ? sx : [sx])]}>
      <Typography variant="h5" sx={titleSx}>
        Reviews to approve
      </Typography>

      {reviews.length > 0 ? (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {reviews.map((rev) => (
            <Box key={rev.id} sx={reviewItemSx}>
              <Box sx={productHeaderSx}>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, color: 'text.primary' }}
                >
                  {rev.productName}
                </Typography>
                <RatingStars value={rev.rating} />
              </Box>

              <Typography variant="body2" sx={commentTextSx}>
                &ldquo;{rev.text}&rdquo;
              </Typography>

              <Box sx={actionButtonsSx}>
                <ActionButton
                  variant="contained"
                  color="secondary"
                  size="small"
                  loading={pendingAction?.id === rev.id && pendingAction.action === 'approved'}
                  disabled={pendingAction?.id === rev.id}
                  onClick={() => handleAction(rev.id, 'approved')}
                  sx={approveBtnSx}
                >
                  Approve
                </ActionButton>

                <ActionButton
                  variant="outlined"
                  color="secondary"
                  size="small"
                  loading={pendingAction?.id === rev.id && pendingAction.action === 'rejected'}
                  disabled={pendingAction?.id === rev.id}
                  onClick={() => handleAction(rev.id, 'rejected')}
                  sx={rejectBtnSx}
                >
                  Reject
                </ActionButton>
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
});

