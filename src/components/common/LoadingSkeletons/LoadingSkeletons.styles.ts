import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const cardSkeletonSx: SxProps<Theme> = {
  borderRadius: '20px',
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  overflow: 'hidden',
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
};

export const cardMediaSkeletonSx: SxProps<Theme> = {
  width: '100%',
  height: { xs: 156, sm: 200, md: 240 },
};

export const cardBodySkeletonSx: SxProps<Theme> = {
  p: { xs: 1.5, sm: 2.5 },
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
};

export const orderCardSkeletonSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 2, sm: 3 },
  backgroundColor: '#FFFFFF',
};

export const profileCardSkeletonSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 2.5, sm: 3.5 },
  backgroundColor: '#FFFFFF',
};
