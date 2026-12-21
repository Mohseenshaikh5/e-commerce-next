'use client';

import { createTheme, alpha } from '@mui/material/styles';
import { tokens } from './tokens';

declare module '@mui/material/styles' {
  interface Palette {
    tokens: typeof tokens;
    blushSurface: string;
    blushBg: string;
    goldAccent: string;
  }
  interface PaletteOptions {
    tokens?: typeof tokens;
    blushSurface?: string;
    blushBg?: string;
    goldAccent?: string;
  }
}

export const theme = createTheme({
  palette: {
    primary: {
      main: tokens.colors.rose,
      dark: tokens.colors.roseDark,
      light: tokens.colors.roseLight,
      contrastText: tokens.colors.white,
    },
    secondary: {
      main: tokens.colors.ink,
      contrastText: tokens.colors.white,
    },
    background: {
      default: tokens.colors.blushBg,
      paper: tokens.colors.white,
    },
    text: {
      primary: tokens.colors.ink,
      secondary: tokens.colors.mutedText,
    },
    divider: tokens.colors.border,
    success: {
      main: tokens.colors.success,
      contrastText: tokens.colors.white,
    },
    blushSurface: tokens.colors.blushSurface,
    blushBg: tokens.colors.blushBg,
    goldAccent: tokens.colors.goldAccent,
    tokens: tokens,
  },
  typography: {
    fontFamily: tokens.fonts.body,
    h1: {
      fontFamily: tokens.fonts.heading,
      fontWeight: 500,
      color: tokens.colors.ink,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontFamily: tokens.fonts.heading,
      fontWeight: 500,
      color: tokens.colors.ink,
      letterSpacing: '-0.015em',
    },
    h3: {
      fontFamily: tokens.fonts.heading,
      fontWeight: 500,
      color: tokens.colors.ink,
      letterSpacing: '-0.01em',
    },
    h4: {
      fontFamily: tokens.fonts.heading,
      fontWeight: 600,
      color: tokens.colors.ink,
    },
    h5: {
      fontFamily: tokens.fonts.heading,
      fontWeight: 600,
      color: tokens.colors.ink,
    },
    h6: {
      fontFamily: tokens.fonts.heading,
      fontWeight: 600,
      color: tokens.colors.ink,
    },
    subtitle1: {
      fontFamily: tokens.fonts.body,
      color: tokens.colors.mutedText,
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    subtitle2: {
      fontFamily: tokens.fonts.body,
      color: tokens.colors.mutedText,
      fontSize: '0.875rem',
      lineHeight: 1.4,
    },
    body1: {
      fontFamily: tokens.fonts.body,
      color: tokens.colors.ink,
      fontSize: '0.9375rem',
      lineHeight: 1.5,
    },
    body2: {
      fontFamily: tokens.fonts.body,
      color: tokens.colors.mutedText,
      fontSize: '0.875rem',
      lineHeight: 1.45,
    },
    button: {
      fontFamily: tokens.fonts.body,
      fontWeight: 600,
      textTransform: 'none',
    },
  },
  shape: {
    borderRadius: 24,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 26,
          minHeight: 44,
          paddingLeft: 20,
          paddingRight: 20,
          textTransform: 'none',
          fontWeight: 600,
          boxShadow: 'none',
          transition: 'transform 0.12s ease, background-color 0.2s ease, border-color 0.2s ease',
          '&:hover': {
            boxShadow: 'none',
          },
          '&:active': {
            transform: 'scale(0.97)',
          },
        },
        sizeSmall: {
          minHeight: 38,
          paddingLeft: 14,
          paddingRight: 14,
        },
        containedPrimary: {
          backgroundColor: tokens.colors.rose,
          color: tokens.colors.white,
          '&:hover': {
            backgroundColor: tokens.colors.roseDark,
          },
        },
        outlinedPrimary: {
          borderColor: tokens.colors.rose,
          color: tokens.colors.rose,
          '&:hover': {
            borderColor: tokens.colors.roseDark,
            backgroundColor: alpha(tokens.colors.rose, 0.04),
          },
        },
        outlinedSecondary: {
          borderColor: tokens.colors.ink,
          color: tokens.colors.ink,
          '&:hover': {
            borderColor: tokens.colors.ink,
            backgroundColor: alpha(tokens.colors.ink, 0.04),
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: tokens.radii.cardSurface,
          border: `1px solid ${tokens.colors.border}`,
          boxShadow: 'none',
          backgroundColor: tokens.colors.white,
          overflow: 'hidden',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        rounded: {
          borderRadius: 24,
        },
        elevation1: {
          boxShadow: '0 4px 20px rgba(42, 30, 30, 0.06)',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        size: 'small',
      },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 24,
            backgroundColor: tokens.colors.white,
            minHeight: 44,
            '& fieldset': {
              borderColor: tokens.colors.border,
            },
            '&:hover fieldset': {
              borderColor: tokens.colors.borderDark,
            },
            '&.Mui-focused fieldset': {
              borderColor: tokens.colors.rose,
              borderWidth: '1.5px',
            },
          },
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          minHeight: 44,
          '& fieldset': {
            borderColor: tokens.colors.border,
          },
          '&:hover fieldset': {
            borderColor: tokens.colors.borderDark,
          },
          '&.Mui-focused fieldset': {
            borderColor: tokens.colors.rose,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          fontWeight: 500,
          fontSize: '0.8125rem',
        },
        outlined: {
          borderColor: tokens.colors.border,
          backgroundColor: tokens.colors.white,
          color: tokens.colors.ink,
          '&:hover': {
            backgroundColor: tokens.colors.blushSurface,
          },
        },
      },
    },
    MuiCheckbox: {
      styleOverrides: {
        root: {
          color: tokens.colors.borderDark,
          '&.Mui-checked': {
            color: tokens.colors.rose,
          },
        },
      },
    },
    MuiRadio: {
      styleOverrides: {
        root: {
          color: tokens.colors.borderDark,
          '&.Mui-checked': {
            color: tokens.colors.rose,
          },
        },
      },
    },
    MuiIconButton: {
      styleOverrides: {
        root: {
          minWidth: 44,
          minHeight: 44,
          transition: 'transform 0.12s ease, background-color 0.2s ease',
          '&:active': {
            transform: 'scale(0.94)',
          },
        },
        sizeSmall: {
          minWidth: 38,
          minHeight: 38,
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 24,
          minHeight: 44,
          backgroundColor: tokens.colors.white,
          '& fieldset': {
            borderColor: tokens.colors.border,
          },
        },
      },
    },
  },
});

