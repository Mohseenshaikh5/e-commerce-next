import type { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const errorContainerStyles: SxProps<Theme> = {
  py: { xs: 5, md: 7 },
  px: { xs: 2, sm: 3 },
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  textAlign: 'center',
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: tokens.radii.cardSurface,
  backgroundColor: 'background.paper',
};

export const errorIconCircleStyles: SxProps<Theme> = {
  width: 56,
  height: 56,
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'rgba(181, 61, 61, 0.08)',
  color: 'error.main',
  mb: 2,
};

export const errorActionsStyles: SxProps<Theme> = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1.5,
  mt: 2.5,
};
