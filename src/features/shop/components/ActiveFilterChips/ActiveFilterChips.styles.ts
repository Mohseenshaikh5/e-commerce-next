import { SxProps, Theme } from '@mui/material';

export const containerStyles: SxProps<Theme> = {
  display: 'flex',
  flexWrap: 'wrap',
  alignItems: 'center',
  gap: 1.5,
};

export const countStyles: SxProps<Theme> = {
  fontWeight: 600,
  color: 'text.primary',
  mr: 0.5,
};

export const filterChipStyles: SxProps<Theme> = {
  borderRadius: '999px',
  backgroundColor: '#FFFFFF',
  border: '1px solid',
  borderColor: 'divider',
  fontWeight: 500,
};

