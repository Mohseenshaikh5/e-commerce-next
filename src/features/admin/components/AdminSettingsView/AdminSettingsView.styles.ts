import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const adminSettingsViewStyles: Record<string, SxProps<Theme>> = {
  root: {
    maxWidth: 880,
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
  card: {
    borderRadius: tokens.radii.cardSurface,
    border: '1px solid',
    borderColor: 'divider',
    p: 4,
    backgroundColor: '#FFFFFF',
  },
  fieldTitle: {
    fontWeight: 600,
    mb: 1,
  },
  actions: {
    mt: 4,
    display: 'flex',
    justifyContent: 'flex-end',
  },
  submitBtn: {
    borderRadius: '999px',
    px: 4,
    py: 1,
  },
};

