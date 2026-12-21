import { SxProps, Theme } from '@mui/material';

export const adminReportsViewStyles: Record<string, SxProps<Theme>> = {
  root: {
    maxWidth: 1280,
    mx: 'auto',
  },
  header: {
    mb: 4,
  },
  title: {
    fontFamily: 'var(--font-fraunces), serif',
    fontSize: '2rem',
    fontWeight: 500,
    mb: 0.5,
  },
  subtitle: {
    color: 'text.secondary',
  },
  grid: {
    mb: 4,
  },
};

