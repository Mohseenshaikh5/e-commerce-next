import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const appBarStyles: SxProps<Theme> = {
  backgroundColor: 'background.default',
  borderBottom: '1px solid',
  borderColor: 'divider',
  zIndex: 1100,
};

export const toolbarStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  px: { xs: 1.5, sm: 3, md: 4 },
  minHeight: { xs: 56, md: 72 },
};

export const brandGroupStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: { xs: 0.5, sm: 1 },
  minWidth: 0,
};

export const mobileMenuButtonStyles: SxProps<Theme> = {
  display: { md: 'none' },
  mr: { xs: 0.25, sm: 1 },
  minWidth: 44,
  minHeight: 44,
};

export const brandTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: { xs: '1.5rem', sm: '1.75rem', md: '2.125rem' },
  color: 'text.primary',
  letterSpacing: '-0.02em',
  lineHeight: 1,
};

export const desktopNavStyles: SxProps<Theme> = {
  display: { xs: 'none', md: 'flex' },
  alignItems: 'center',
  gap: 3.5,
};

export const getDesktopNavLinkStyles = (highlight?: boolean): SxProps<Theme> => ({
  fontWeight: 500,
  fontSize: '0.9375rem',
  color: highlight ? 'primary.main' : 'text.primary',
  transition: 'color 0.2s ease',
  '&:hover': {
    color: 'primary.main',
  },
});

export const rightGroupStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: { xs: 0.5, sm: 1.5 },
};

export const getSearchFormStyles = (isFocused: boolean): SxProps<Theme> => ({
  position: 'relative',
  display: { xs: 'none', sm: 'flex' },
  alignItems: 'center',
  backgroundColor: '#FFFFFF',
  borderRadius: '999px',
  border: '1px solid',
  borderColor: isFocused ? 'primary.main' : 'divider',
  px: 2,
  py: 0.5,
  width: { sm: 200, md: 260 },
  transition: 'all 0.2s ease',
});

export const searchIconStyles: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: 20,
  mr: 1,
};

export const searchInputStyles: SxProps<Theme> = {
  fontSize: '0.875rem',
  color: 'text.primary',
  width: '100%',
  '& input::placeholder': {
    color: 'text.secondary',
    opacity: 0.75,
  },
};

export const searchDropdownPaperStyles: SxProps<Theme> = {
  position: 'absolute',
  top: '120%',
  left: 0,
  right: 0,
  zIndex: 1200,
  borderRadius: tokens.radii.cardSurface,
  overflow: 'hidden',
  maxHeight: 320,
  overflowY: 'auto',
};

export const iconButtonStyles: SxProps<Theme> = {
  color: 'text.primary',
  minWidth: 44,
  minHeight: 44,
  '&:hover': {
    color: 'primary.main',
    backgroundColor: 'blushSurface',
  },
};

export const desktopActionIconStyles: SxProps<Theme> = {
  ...iconButtonStyles,
  display: { xs: 'none', sm: 'inline-flex' },
};

export const mobileSearchButtonStyles: SxProps<Theme> = {
  ...iconButtonStyles,
  display: { xs: 'inline-flex', sm: 'none' },
};

export const mobileSearchDrawerStyles: SxProps<Theme> = {
  display: { xs: 'block', sm: 'none' },
  px: 1.5,
  pb: 1.5,
  pt: 0.5,
  backgroundColor: 'background.default',
  borderTop: '1px solid',
  borderColor: 'divider',
};

export const mobileSearchInputBoxStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  backgroundColor: '#FFFFFF',
  borderRadius: '999px',
  border: '1px solid',
  borderColor: 'divider',
  px: 1.5,
  minHeight: 44,
};

export const mobileCategoryStripStyles: SxProps<Theme> = {
  display: { xs: 'flex', md: 'none' },
  alignItems: 'center',
  gap: 1,
  overflowX: 'auto',
  px: 1.5,
  py: 1,
  borderTop: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'background.default',
};

export const getMobileCategoryChipStyles = (highlight?: boolean): SxProps<Theme> => ({
  flexShrink: 0,
  height: 36,
  px: 1.5,
  borderRadius: '999px',
  fontWeight: highlight ? 600 : 500,
  fontSize: '0.8125rem',
  backgroundColor: highlight ? 'blushSurface' : '#FFFFFF',
  color: highlight ? 'primary.main' : 'text.primary',
  border: '1px solid',
  borderColor: highlight ? 'primary.light' : 'divider',
  textDecoration: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  whiteSpace: 'nowrap',
  '&:active': {
    transform: 'scale(0.96)',
  },
});

export const userMenuPaperPropsSx: SxProps<Theme> = {
  borderRadius: 1,
  mt: 1,
  minWidth: 200,
  boxShadow: '0 8px 30px rgba(42, 30, 30, 0.1)',
};

export const badgeStyles: SxProps<Theme> = {
  '& .MuiBadge-badge': {
    fontSize: '0.7rem',
    height: 18,
    minWidth: 18,
  },
};

