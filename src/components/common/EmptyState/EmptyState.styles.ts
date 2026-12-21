import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const rootContainerSx: SxProps<Theme> = {
  py: 8,
  px: 3,
  textAlign: 'center',
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: 'background.paper',
  borderRadius: tokens.radii.cardSurface,
  border: '1px dashed',
  borderColor: 'divider',
};

export const iconWrapperSx: SxProps<Theme> = {
  mb: 2,
  width: 64,
  height: 64,
  borderRadius: '50%',
  backgroundColor: 'blushSurface',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: 'primary.main',
};

export const titleSx: SxProps<Theme> = {
  fontWeight: 600,
  mb: 1,
};

export const descriptionSx: SxProps<Theme> = {
  color: 'text.secondary',
  maxWidth: 440,
  mb: 3,
};

