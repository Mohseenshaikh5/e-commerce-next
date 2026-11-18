import { SxProps, Theme } from '@mui/material';

export const paperStyles: SxProps<Theme> = {
  width: 280,
  backgroundColor: 'background.default',
  p: 3,
};

export const headerRowStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  mb: 2,
};

export const brandTitleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
};

export const getNavLinkItemStyles = (highlight?: boolean): SxProps<Theme> => ({
  borderRadius: 2,
  mb: 0.5,
  color: highlight ? 'primary.main' : 'text.primary',
  fontWeight: highlight ? 600 : 500,
});

export const accountSectionTitleStyles: SxProps<Theme> = {
  color: 'text.secondary',
  px: 1,
  mb: 1,
  display: 'block',
};

export const adminLinkTextStyles: SxProps<Theme> = {
  color: 'primary.main',
  fontWeight: 600,
};

