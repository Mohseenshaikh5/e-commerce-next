import { SxProps, Theme } from '@mui/material';

export const containerStyles: SxProps<Theme> = {
  py: 4,
  my: 2,
  borderTop: '1px solid',
  borderBottom: '1px solid',
  borderColor: 'divider',
};

export const itemRowStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 2,
};

export const iconWrapperStyles: SxProps<Theme> = {
  color: 'primary.main',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
};

export const titleStyles: SxProps<Theme> = {
  fontWeight: 700,
  color: 'text.primary',
  lineHeight: 1.25,
  fontSize: { xs: '0.875rem', sm: '0.9375rem' },
};

export const subtitleStyles: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: '0.8125rem',
  lineHeight: 1.2,
};

