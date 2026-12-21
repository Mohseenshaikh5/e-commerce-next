import { SxProps, Theme } from '@mui/material';

export const drawerPaperSx: SxProps<Theme> = {
  width: { xs: '100%', sm: 420 },
  maxWidth: '100%',
  backgroundColor: 'background.default',
  display: 'flex',
  flexDirection: 'column',
};

export const drawerHeaderSx: SxProps<Theme> = {
  p: 2.5,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  borderBottom: '1px solid',
  borderColor: 'divider',
};

export const headerTitleSx: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontWeight: 600,
};

export const closeButtonSx: SxProps<Theme> = {
  minWidth: 44,
  minHeight: 44,
};

export const drawerContentSx: SxProps<Theme> = {
  flexGrow: 1,
  overflowY: 'auto',
  px: 2.5,
  py: 1,
};

export const drawerFooterSx: SxProps<Theme> = {
  p: 2.5,
  pb: { xs: 'calc(20px + var(--sai-bottom))', sm: 2.5 },
  borderTop: '1px solid',
  borderColor: 'divider',
  backgroundColor: 'background.paper',
};

export const subtotalRowSx: SxProps<Theme> = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  mb: 1,
};

export const taxesNoticeSx: SxProps<Theme> = {
  color: 'text.secondary',
  display: 'block',
  mb: 2,
};

export const checkoutButtonSx: SxProps<Theme> = {
  py: 1.5,
  borderRadius: '999px',
  fontSize: '1rem',
  fontWeight: 600,
};

export const emptyStateSx: SxProps<Theme> = {
  border: 'none',
  backgroundColor: 'transparent',
  my: 4,
};

