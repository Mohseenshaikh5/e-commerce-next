import * as React from 'react';
import { SxProps, Theme } from '@mui/material';

export const containerSx: SxProps<Theme> = {
  mb: 3,
};

export const separatorSx: SxProps<Theme> = {
  fontSize: 16,
  color: 'text.secondary',
};

export const linkTextSx: SxProps<Theme> = {
  color: 'text.secondary',
  '&:hover': {
    color: 'primary.main',
    textDecoration: 'underline',
  },
};

export const activeTextSx: SxProps<Theme> = {
  color: 'text.primary',
  fontWeight: 500,
};

export const linkStyle: React.CSSProperties = {
  textDecoration: 'none',
  color: 'inherit',
};

