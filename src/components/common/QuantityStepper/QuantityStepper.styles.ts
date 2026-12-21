import { SxProps, Theme } from '@mui/material';

export const containerSx = (isSmall: boolean): SxProps<Theme> => ({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderRadius: '999px',
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'background.paper',
  px: isSmall ? 1 : 1.5,
  py: isSmall ? 0.25 : 0.5,
  minWidth: isSmall ? 84 : 110,
  height: isSmall ? 40 : 44,
});

export const valueSx = (isSmall: boolean): SxProps<Theme> => ({
  fontWeight: 600,
  fontSize: isSmall ? '0.875rem' : '1rem',
  px: 1,
  minWidth: 24,
  textAlign: 'center',
  userSelect: 'none',
});

export const buttonSx: SxProps<Theme> = {
  minWidth: 40,
  minHeight: 40,
  p: 0.75,
  color: 'text.primary',
  '&.Mui-disabled': {
    color: 'text.disabled',
  },
};

