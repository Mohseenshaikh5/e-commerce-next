import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const headerSectionStyles: SxProps<Theme> = {
  mb: 4,
};

export const pageTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '2rem', sm: '2.75rem' },
  fontWeight: 500,
  mb: 1.5,
};

export const pageDescriptionStyles: SxProps<Theme> = {
  color: 'text.secondary',
  maxWidth: 640,
  fontSize: { xs: '0.9375rem', sm: '1.0625rem' },
};

export const filterBarRowStyles: SxProps<Theme> = {
  display: 'flex',
  flexDirection: { xs: 'column', sm: 'row' },
  justifyContent: 'space-between',
  alignItems: { xs: 'stretch', sm: 'center' },
  gap: { xs: 1.5, sm: 2 },
  mb: { xs: 3, md: 4 },
  pb: 2,
  borderBottom: '1px solid',
  borderColor: 'divider',
};

export const leftControlsStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  flexWrap: 'wrap',
  gap: 1.5,
  width: '100%',
};

export const mobileFilterButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  minWidth: 108,
  minHeight: 44,
  borderColor: 'divider',
};

export const stickySidebarStyles: SxProps<Theme> = {
  position: 'sticky',
  top: 96,
};

export const paginationBoxStyles: SxProps<Theme> = {
  mt: 7,
  mb: 4,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 2,
};

export const loadMoreButtonStyles: SxProps<Theme> = {
  borderRadius: '999px',
  px: 5,
  py: 1.25,
  fontWeight: 600,
  borderColor: 'text.primary',
  '&:hover': {
    backgroundColor: 'blushSurface',
  },
};

export const emptyStateBoxStyles: SxProps<Theme> = {
  py: 10,
  textAlign: 'center',
  backgroundColor: 'background.paper',
  borderRadius: tokens.radii.cardSurface,
  border: '1px dashed',
  borderColor: 'divider',
};

