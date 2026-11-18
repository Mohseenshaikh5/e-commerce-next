import { SxProps, Theme } from '@mui/material';

export const containerStyles: SxProps<Theme> = {
  mt: 8,
  pt: 6,
  borderTop: '1px solid',
  borderColor: 'divider',
};

export const sectionTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: '1.25rem',
  fontWeight: 600,
  mb: 1.5,
};

export const sectionBodyStyles: SxProps<Theme> = {
  color: 'text.secondary',
  lineHeight: 1.6,
};

