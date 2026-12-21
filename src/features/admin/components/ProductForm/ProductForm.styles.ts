import { SxProps, Theme } from '@mui/material';

export const productFormCardSx: SxProps<Theme> = {
  borderRadius: '24px',
  border: '1px solid',
  borderColor: 'divider',
  p: { xs: 3, sm: 4 },
  backgroundColor: '#FFFFFF',
};

export const formActionsSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: 2,
  mt: 4,
};

export const submitBtnSx: SxProps<Theme> = {
  px: 4,
};

