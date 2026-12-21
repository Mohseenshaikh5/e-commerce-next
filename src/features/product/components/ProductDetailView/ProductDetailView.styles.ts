import { SxProps, Theme } from '@mui/material';

export const categorySubtitleStyles: SxProps<Theme> = {
  fontWeight: 700,
  letterSpacing: '0.12em',
  color: 'primary.main',
  display: 'block',
  mb: 1,
  textTransform: 'uppercase',
};

export const productTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '2rem', sm: '2.75rem' },
  fontWeight: 500,
  color: 'text.primary',
  lineHeight: 1.2,
  mb: 1.5,
};

export const reviewsAnchorStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  mb: 2.5,
  cursor: 'pointer',
};

export const reviewLinkTextStyles: SxProps<Theme> = {
  color: 'text.secondary',
  textDecoration: 'underline',
  fontSize: '0.875rem',
  '&:hover': { color: 'primary.main' },
};

export const priceTagBoxStyles: SxProps<Theme> = {
  mb: 1,
};

export const taxInclusiveStyles: SxProps<Theme> = {
  color: 'text.secondary',
  display: 'block',
  mb: 3,
};

export const descriptionStyles: SxProps<Theme> = {
  color: 'text.secondary',
  lineHeight: 1.6,
  mb: 3,
};

export const actionsRowStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  mt: 3,
  mb: 2,
};

export const addToBagButtonStyles: SxProps<Theme> = {
  py: 1.5,
  borderRadius: '999px',
  fontSize: '1rem',
  fontWeight: 600,
};

export const getWishlistButtonStyles = (isActive: boolean): SxProps<Theme> => ({
  border: '1px solid',
  borderColor: 'divider',
  borderRadius: '50%',
  p: 1.5,
  minWidth: 48,
  minHeight: 48,
  color: isActive ? 'primary.main' : 'text.primary',
  '&:hover': {
    backgroundColor: 'blushSurface',
    color: 'primary.main',
  },
});

export const buyNowButtonStyles: SxProps<Theme> = {
  py: 1.5,
  borderRadius: '999px',
  fontSize: '1rem',
  fontWeight: 600,
  borderColor: 'text.primary',
  color: 'text.primary',
  '&:hover': {
    backgroundColor: 'blushSurface',
  },
};

export const relatedSectionStyles: SxProps<Theme> = {
  mt: { xs: 6, md: 10 },
  mb: 6,
};

export const stockStatusChipStyles = (inStock: boolean, lowStock: boolean): SxProps<Theme> => ({
  mb: 2,
  fontWeight: 600,
  fontSize: '0.75rem',
  backgroundColor: !inStock
    ? 'rgba(181, 61, 61, 0.1)'
    : lowStock
      ? 'rgba(217, 119, 6, 0.12)'
      : 'rgba(46, 125, 91, 0.1)',
  color: !inStock
    ? 'error.main'
    : lowStock
      ? '#B45309'
      : 'success.main',
});

export const stickyMobileBarStyles: SxProps<Theme> = {
  display: { xs: 'flex', md: 'none' },
  position: 'fixed',
  bottom: 'calc(60px + var(--sai-bottom))',
  left: 0,
  right: 0,
  zIndex: 1140,
  backgroundColor: 'rgba(255, 255, 255, 0.96)',
  backdropFilter: 'blur(12px)',
  borderTop: '1px solid',
  borderColor: 'divider',
  px: 2,
  py: 1.25,
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 2,
  boxShadow: '0 -4px 16px rgba(42, 30, 30, 0.08)',
};

