import { SxProps, Theme } from '@mui/material';

export const containerStyles: SxProps<Theme> = {
  my: 3.5,
  pt: 3,
  borderTop: '1px solid',
  borderColor: 'divider',
};

export const titleStyles: SxProps<Theme> = {
  fontWeight: 600,
  mb: 1.5,
};

export const formRowStyles: SxProps<Theme> = {
  display: 'flex',
  gap: 1.5,
  maxWidth: 420,
  mb: 1.5,
};

export const inputFieldSx: SxProps<Theme> = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '999px',
    backgroundColor: '#FFFFFF',
  },
};

export const checkButtonSx: SxProps<Theme> = {
  borderRadius: '999px',
  minWidth: 90,
  px: 3,
};

export const successBoxStyles: SxProps<Theme> = {
  p: 1.75,
  borderRadius: 3,
  backgroundColor: 'rgba(76, 102, 87, 0.08)',
  border: '1px solid rgba(76, 102, 87, 0.2)',
  mb: 2,
};

export const successHeaderRowStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  mb: 0.5,
};

export const successTextStyles: SxProps<Theme> = {
  fontWeight: 600,
  color: 'success.main',
};

export const trustListStyles: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1,
  mt: 2,
};

export const trustItemStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1.5,
  color: 'text.secondary',
};

export const trustIconStyles: SxProps<Theme> = {
  fontSize: 18,
  color: 'primary.main',
};

