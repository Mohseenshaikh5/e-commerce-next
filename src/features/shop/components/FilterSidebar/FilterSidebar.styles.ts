import { SxProps, Theme } from '@mui/material';

export const containerStyles: SxProps<Theme> = {
  width: '100%',
};

export const headerRowStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  mb: 2.5,
};

export const headerTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: '1.25rem',
};

export const clearButtonStyles: SxProps<Theme> = {
  p: 0,
  minHeight: 'auto',
  fontSize: '0.8125rem',
  color: 'primary.main',
  fontWeight: 500,
  textDecoration: 'underline',
  '&:hover': { backgroundColor: 'transparent' },
};

export const sectionCaptionStyles: SxProps<Theme> = {
  fontWeight: 700,
  letterSpacing: '0.08em',
  color: 'text.secondary',
  display: 'block',
  mb: 1.5,
};

export const priceInputsRowStyles: SxProps<Theme> = {
  display: 'flex',
  gap: 1.5,
  alignItems: 'center',
};

export const priceInputSx: SxProps<Theme> = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '12px',
    backgroundColor: '#FFFFFF',
  },
};

export const labelTypographySx: SxProps<Theme> = {
  fontSize: '0.875rem',
};

