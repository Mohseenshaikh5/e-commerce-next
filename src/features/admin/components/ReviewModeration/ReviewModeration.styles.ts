import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const moderationCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  p: { xs: 2.5, sm: 3.5 },
  height: '100%',
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: '1.25rem',
  mb: 3,
};

export const reviewItemSx: SxProps<Theme> = {
  pb: 2.5,
  borderBottom: '1px solid',
  borderColor: 'divider',
  '&:last-child': { borderBottom: 0, pb: 0 },
};

export const productHeaderSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  mb: 1,
};

export const commentTextSx: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: '0.875rem',
  lineHeight: 1.5,
  mb: 2,
};

export const actionButtonsSx: SxProps<Theme> = {
  display: 'flex',
  gap: 1.5,
};

export const approveBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  backgroundColor: '#2A1E1E',
  color: '#FFFFFF',
  px: 2.5,
  py: 0.5,
  fontSize: '0.8125rem',
  '&:hover': { backgroundColor: '#3D2D2D' },
};

export const rejectBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  borderColor: 'divider',
  color: 'text.primary',
  px: 2.5,
  py: 0.5,
  fontSize: '0.8125rem',
};

