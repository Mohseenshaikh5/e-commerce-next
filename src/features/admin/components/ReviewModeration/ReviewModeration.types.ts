import { SxProps, Theme } from '@mui/material';

export interface PendingReview {
  id: string;
  productName: string;
  rating: number;
  text: string;
}

export interface ReviewModerationProps {
  initialReviews?: PendingReview[];
  sx?: SxProps<Theme>;
}

