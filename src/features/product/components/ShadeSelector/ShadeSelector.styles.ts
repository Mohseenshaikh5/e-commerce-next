import { SxProps, Theme } from '@mui/material';

export const containerStyles: SxProps<Theme> = {
  my: 2.5,
};

export const labelStyles: SxProps<Theme> = {
  mb: 1.5,
  fontWeight: 500,
};

export const swatchesRowStyles: SxProps<Theme> = {
  display: 'flex',
  flexWrap: 'wrap',
  gap: 1.5,
  alignItems: 'center',
};

export const getSwatchStyles = (hex: string, isSelected: boolean): SxProps<Theme> => ({
  width: 40,
  height: 40,
  borderRadius: '50%',
  backgroundColor: hex,
  cursor: 'pointer',
  position: 'relative',
  border: isSelected ? '2px solid #FFFFFF' : '1px solid rgba(0,0,0,0.1)',
  boxShadow: isSelected ? '0 0 0 2px #2A1E1E' : 'none',
  transition: 'all 0.15s ease-in-out',
  '&:hover': {
    transform: 'scale(1.08)',
  },
});

