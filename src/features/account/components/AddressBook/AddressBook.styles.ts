import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const addressCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: 3.5,
  backgroundColor: '#FFFFFF',
  height: '100%',
};

export const cardTitleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  mb: 2.5,
};

export const addressDetailsSx: SxProps<Theme> = {
  color: 'text.secondary',
  lineHeight: 1.6,
};

export const dividerSx: SxProps<Theme> = {
  my: 3,
};

export const manageButtonSx: SxProps<Theme> = {
  borderRadius: '999px',
  px: 2.5,
};

