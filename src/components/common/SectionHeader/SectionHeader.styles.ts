import { SxProps, Theme } from '@mui/material';

export const getRootStyles = (align: 'left' | 'center'): SxProps<Theme> => ({
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  alignItems: align === 'center' ? 'center' : { xs: 'flex-start', sm: 'flex-end' },
  justifyContent: 'space-between',
  mb: { xs: 3, md: 4 },
  textAlign: align,
});

export const titleStyles: SxProps<Theme> = {
  fontSize: { xs: '1.75rem', sm: '2.25rem' },
  fontWeight: 500,
  color: 'text.primary',
};

export const subtitleStyles: SxProps<Theme> = {
  mt: 1,
  color: 'text.secondary',
  maxWidth: 600,
};

export const actionButtonStyles: SxProps<Theme> = {
  mt: { xs: 1.5, sm: 0 },
  p: 0,
  minHeight: 'auto',
  color: 'text.primary',
  fontWeight: 600,
  textDecoration: 'underline',
  textUnderlineOffset: 4,
  '&:hover': {
    backgroundColor: 'transparent',
    color: 'primary.main',
  },
};

