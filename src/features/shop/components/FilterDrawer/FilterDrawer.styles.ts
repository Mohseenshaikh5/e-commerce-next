import { SxProps, Theme } from '@mui/material';

export const paperStyles: SxProps<Theme> = {
  width: { xs: '100%', sm: 340 },
  maxWidth: { xs: '100vw', sm: '85vw' },
  maxHeight: { xs: '85vh', sm: '100vh' },
  borderTopLeftRadius: { xs: 20, sm: 0 },
  borderTopRightRadius: { xs: 20, sm: 0 },
  backgroundColor: 'background.default',
  p: { xs: 2.5, sm: 3 },
  display: 'flex',
  flexDirection: 'column',
};

export const headerRowStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  mb: 1.5,
};

export const titleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
};

export const scrollBoxStyles: SxProps<Theme> = {
  overflowY: 'auto',
  flexGrow: 1,
  pr: 0.5,
};

export const footerBoxStyles: SxProps<Theme> = {
  pt: 2,
  mt: 2,
  borderTop: '1px solid',
  borderColor: 'divider',
};

