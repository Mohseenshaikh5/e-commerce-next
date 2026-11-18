import { SxProps, Theme } from '@mui/material';

export const profileCardSx: SxProps<Theme> = {
  borderRadius: 1,
  border: '1px solid',
  borderColor: 'divider',
  p: 3.5,
  backgroundColor: '#FFFFFF',
  height: '100%',
};

export const userRowSx: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  gap: 2,
  mb: 3,
};

export const avatarSx: SxProps<Theme> = {
  width: 56,
  height: 56,
  backgroundColor: 'primary.main',
  fontSize: '1.25rem',
  fontWeight: 600,
};

export const userNameSx: SxProps<Theme> = {
  fontWeight: 600,
};

export const dividerSx: SxProps<Theme> = {
  my: 2,
};

export const detailsListSx: SxProps<Theme> = {
  display: 'flex',
  flexDirection: 'column',
  gap: 1.5,
};

export const fieldLabelSx: SxProps<Theme> = {
  color: 'text.secondary',
};

export const fieldValueSx: SxProps<Theme> = {
  fontWeight: 500,
};

export const buttonGroupSx: SxProps<Theme> = {
  display: 'flex',
  gap: 2,
};

export const ordersButtonSx: SxProps<Theme> = {
  borderRadius: '999px',
  px: 2.5,
};

export const toggleAdminButtonSx: SxProps<Theme> = {
  color: 'primary.main',
  fontSize: '0.8125rem',
};

