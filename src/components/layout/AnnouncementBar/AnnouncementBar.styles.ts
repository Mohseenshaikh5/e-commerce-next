import { SxProps, Theme } from '@mui/material';

export const rootStyles: SxProps<Theme> = {
  backgroundColor: 'secondary.main',
  color: '#FFFFFF',
  py: 0.75,
  px: { xs: 1.5, sm: 2 },
  textAlign: 'center',
  fontSize: { xs: '0.75rem', sm: '0.8125rem' },
  letterSpacing: '0.02em',
  lineHeight: 1.4,
};

export const textStyles: SxProps<Theme> = {
  color: 'rgba(255, 255, 255, 0.92)',
  fontWeight: 400,
  display: 'block',
  wordBreak: 'break-word',
};

