import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const productsWrapperSx: SxProps<Theme> = {
  maxWidth: 1280,
  mx: 'auto',
};

export const headerFlexSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  mb: 4,
};

export const titleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: '2rem',
  fontWeight: 500,
  mb: 0.5,
};

export const addBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  px: 3,
  fontWeight: 600,
};

export const tableCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: 3,
  backgroundColor: '#FFFFFF',
};

export const getThumbnailSx = (tintBg?: string): SxProps<Theme> => ({
  width: 44,
  height: 44,
  borderRadius: 2,
  backgroundColor: tintBg || '#F3E1DC',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  position: 'relative',
  overflow: 'hidden',
  p: 0.5,
});

