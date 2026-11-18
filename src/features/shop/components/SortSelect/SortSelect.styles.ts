import { SxProps, Theme } from '@mui/material';

export const containerStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
};

export const labelStyles: SxProps<Theme> = {
  color: 'text.secondary',
  whiteSpace: 'nowrap',
  display: { xs: 'none', sm: 'block' },
};

export const selectStyles: SxProps<Theme> = {
  borderRadius: '999px',
  backgroundColor: '#FFFFFF',
  fontSize: '0.875rem',
  minWidth: 150,
  '& .MuiSelect-select': {
    py: 0.85,
    px: 2,
  },
};

