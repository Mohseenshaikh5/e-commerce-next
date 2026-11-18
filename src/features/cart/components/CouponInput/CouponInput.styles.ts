import { SxProps, Theme } from '@mui/material';

export const appliedBoxSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  p: 1.5,
  backgroundColor: 'rgba(76, 102, 87, 0.08)',
  borderRadius: 3,
  border: '1px solid rgba(76, 102, 87, 0.2)',
};

export const appliedInfoSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
};

export const removeBtnSx: SxProps<Theme> = {
  color: 'error.main',
  fontSize: '0.75rem',
  p: 0,
  minHeight: 'auto',
  textDecoration: 'underline',
};

export const inputGroupSx: SxProps<Theme> = {
  display: 'flex',
  gap: 1,
};

export const textFieldSx: SxProps<Theme> = {
  '& .MuiOutlinedInput-root': {
    borderRadius: '999px',
    backgroundColor: 'background.paper',
  },
};

export const applyBtnSx: SxProps<Theme> = {
  borderRadius: '999px',
  minWidth: 90,
  px: 2.5,
};

export const errorMsgSx: SxProps<Theme> = {
  color: 'error.main',
  mt: 0.5,
  display: 'block',
  px: 1,
};

