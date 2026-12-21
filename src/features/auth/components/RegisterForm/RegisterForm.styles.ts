import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const registerCardSx: SxProps<Theme> = {
  borderRadius: tokens.radii.cardSurface,
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 2.5, sm: 3.5 },
  backgroundColor: '#FFFFFF',
};

export const formFieldsSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

export const submitButtonSx: SxProps<Theme> = {
  borderRadius: '999px',
  py: 1.35,
  mt: 0.5,
  fontWeight: 600,
};

export const footerSwitchSx: SxProps<Theme> = {
  mt: 3,
  pt: 2,
  borderTop: '1px solid',
  borderColor: 'divider',
  textAlign: 'center',
};
