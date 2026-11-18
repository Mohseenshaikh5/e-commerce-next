import { SxProps, Theme } from '@mui/material';

export const paperStyles: SxProps<Theme> = {
  borderRadius: 4,
  p: { xs: 1.5, sm: 2.5 },
  backgroundColor: 'background.default',
};

export const titleStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  fontFamily: 'var(--font-fraunces), serif',
};

export const titleGroupStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
};

export const stepBadgeStyles: SxProps<Theme> = {
  color: 'primary.main',
  fontWeight: 700,
  mb: 1,
  display: 'block',
};

export const questionTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  mb: 3,
};

export const optionsContainerStyles: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
};

export const getOptionBoxStyles = (isSelected: boolean): SxProps<Theme> => ({
  p: 2,
  borderRadius: 3,
  border: '1px solid',
  borderColor: isSelected ? 'primary.main' : 'divider',
  backgroundColor: isSelected ? 'blushSurface' : '#FFFFFF',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  transition: 'all 0.15s ease',
  '&:hover': {
    borderColor: 'primary.main',
  },
});

export const recommendedCardStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  p: 1.5,
  borderRadius: 3,
  border: '1px solid',
  borderColor: 'divider',
};

export const getThumbnailBoxStyles = (backgroundColor: string): SxProps<Theme> => ({
  width: 56,
  height: 56,
  borderRadius: 2,
  backgroundColor,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
});

