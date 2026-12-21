import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const adminReviewsViewStyles: Record<string, SxProps<Theme>> = {
  root: {
    maxWidth: 1280,
    mx: 'auto',
  },
  header: {
    mb: 4,
  },
  title: {
    fontFamily: 'var(--font-fraunces), serif',
    fontSize: '2rem',
    fontWeight: 500,
    mb: 0.5,
  },
  subtitle: {
    color: 'text.secondary',
  },
  card: {
    borderRadius: tokens.radii.cardSurface,
    border: '1px solid',
    borderColor: 'divider',
    p: 3,
    backgroundColor: '#FFFFFF',
  },
  tabs: {
    mb: 3,
    borderBottom: '1px solid',
    borderColor: 'divider',
  },
  tab: {
    fontWeight: 600,
  },
  reviewCard: {
    borderRadius: tokens.radii.cardSurface,
    border: '1px solid',
    borderColor: 'divider',
    p: 2.5,
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
  },
  reviewHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    mb: 1,
  },
  productName: {
    fontWeight: 600,
  },
  ratingRow: {
    display: 'flex',
    alignItems: 'center',
    gap: 1,
    mb: 1.5,
  },
  reviewMeta: {
    color: 'text.secondary',
  },
  reviewTitle: {
    fontWeight: 600,
    mb: 0.5,
  },
  reviewComment: {
    color: 'text.secondary',
    lineHeight: 1.5,
    mb: 2,
  },
  actionBox: {
    display: 'flex',
    gap: 1.5,
    pt: 1,
    borderTop: '1px solid',
    borderColor: 'divider',
  },
  approveBtn: {
    borderRadius: '999px',
    px: 2,
  },
  rejectBtn: {
    borderRadius: '999px',
    px: 2,
  },
};

