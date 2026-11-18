import { SxProps, Theme } from '@mui/material';

export const chartCardSx: SxProps<Theme> = {
  borderRadius: '24px',
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  p: { xs: 2.5, sm: 3.5 },
  height: '100%',
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'space-between',
};

export const chartHeaderSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'baseline',
  mb: 4,
};

export const chartTitleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
  fontSize: '1.25rem',
};

export const barAreaSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'flex-end',
  justifyContent: 'space-between',
  height: 180,
  pt: 3,
  gap: 1.5,
};

export const barColumnSx: SxProps<Theme> = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  height: '100%',
  justifyContent: 'flex-end',
};

export const getBarSx = (heightPercent: number): SxProps<Theme> => ({
  width: '100%',
  maxWidth: 42,
  height: `${heightPercent}%`,
  backgroundColor: 'primary.main',
  borderRadius: '6px 6px 0 0',
  transition: 'height 0.4s ease, opacity 0.2s ease',
  '&:hover': {
    opacity: 0.85,
  },
});
