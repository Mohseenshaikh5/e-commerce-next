import { SxProps, Theme } from '@mui/material';

export const footerRootStyles: SxProps<Theme> = {
  backgroundColor: 'secondary.main',
  color: '#FFFFFF',
  pt: { xs: 6, md: 8 },
  pb: { xs: 'calc(80px + var(--sai-bottom))', md: 4 },
  mt: 'auto',
};

export const containerStyles: SxProps<Theme> = {
  px: { xs: 2, sm: 3, md: 4 },
};

export const brandTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: '2rem',
  color: '#FFFFFF',
  mb: 1.5,
  letterSpacing: '-0.02em',
};

export const brandTaglineStyles: SxProps<Theme> = {
  color: 'rgba(255, 255, 255, 0.7)',
  maxWidth: 280,
  lineHeight: 1.6,
};

export const columnHeadingStyles: SxProps<Theme> = {
  fontWeight: 700,
  letterSpacing: '0.08em',
  color: 'rgba(255, 255, 255, 0.5)',
  display: 'block',
  mb: 2,
};

export const linkListStyles: SxProps<Theme> = {
  listStyle: 'none',
  p: 0,
  m: 0,
};

export const linkItemStyles: SxProps<Theme> = {
  mb: 1.25,
};

export const linkTextStyles: SxProps<Theme> = {
  color: 'rgba(255, 255, 255, 0.85)',
  '&:hover': {
    color: '#FFFFFF',
    textDecoration: 'underline',
  },
};

export const dividerStyles: SxProps<Theme> = {
  my: 4,
  borderColor: 'rgba(255, 255, 255, 0.12)',
};

export const bottomRowStyles: SxProps<Theme> = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 2,
  textAlign: { xs: 'center', sm: 'left' },
};

export const copyrightStyles: SxProps<Theme> = {
  color: 'rgba(255, 255, 255, 0.5)',
  fontSize: '0.8125rem',
};

export const paymentMethodsStyles: SxProps<Theme> = {
  color: 'rgba(255, 255, 255, 0.65)',
  fontSize: '0.8125rem',
};

