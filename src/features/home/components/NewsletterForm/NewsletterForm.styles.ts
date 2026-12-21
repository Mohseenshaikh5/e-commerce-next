import { SxProps, Theme } from '@mui/material';

export const containerStyles: SxProps<Theme> = {
  py: { xs: 6, md: 8 },
  display: 'flex',
  flexDirection: { xs: 'column', md: 'row' },
  alignItems: { xs: 'flex-start', md: 'center' },
  justifyContent: 'space-between',
  gap: 3,
  borderTop: '1px solid',
  borderColor: 'divider',
};

export const textBlockStyles: SxProps<Theme> = {
  maxWidth: 460,
};

export const titleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '1.75rem', sm: '2.25rem' },
  fontWeight: 500,
  color: 'text.primary',
  mb: 1,
};

export const formContainerStyles: SxProps<Theme> = {
  width: { xs: '100%', md: 'auto' },
  maxWidth: 480,
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: { xs: 'stretch', md: 'flex-end' },
};

export const inputRowStyles: SxProps<Theme> = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  width: '100%',
  gap: 1.5,
};

export const inputFieldSx: SxProps<Theme> = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '999px',
    backgroundColor: '#FFFFFF',
    minHeight: 44,
  },
};

export const subscribeButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  px: 3.5,
  py: 1,
  minHeight: 44,
  backgroundColor: '#2A1E1E',
  color: '#FFFFFF',
  minWidth: { xs: '100%', sm: 120 },
  '&:hover': {
    backgroundColor: '#3D2D2D',
  },
};

