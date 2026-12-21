import type { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';
import type { BannerGradientTheme } from '@/types/banner';

const THEME_GRADIENTS: Record<
  BannerGradientTheme,
  { bg: string; badgeBg: string; aura: string }
> = {
  rose: {
    bg: 'linear-gradient(135deg, #FDF2F4 0%, #F7DDE3 52%, #EED0D8 100%)',
    badgeBg: 'rgba(181, 72, 93, 0.1)',
    aura: 'radial-gradient(circle, rgba(181,72,93,0.18) 0%, rgba(255,255,255,0) 72%)',
  },
  peach: {
    bg: 'linear-gradient(135deg, #FFF7F0 0%, #FBE6D6 55%, #F4D4BE 100%)',
    badgeBg: 'rgba(192, 108, 62, 0.12)',
    aura: 'radial-gradient(circle, rgba(224,132,80,0.2) 0%, rgba(255,255,255,0) 72%)',
  },
  berry: {
    bg: 'linear-gradient(135deg, #FBF2F6 0%, #EED7E3 52%, #E2C0D3 100%)',
    badgeBg: 'rgba(128, 38, 86, 0.1)',
    aura: 'radial-gradient(circle, rgba(140,46,94,0.2) 0%, rgba(255,255,255,0) 72%)',
  },
  lavender: {
    bg: 'linear-gradient(135deg, #F8F4FC 0%, #E9DFF5 52%, #DDD0EE 100%)',
    badgeBg: 'rgba(108, 72, 150, 0.12)',
    aura: 'radial-gradient(circle, rgba(124,90,170,0.18) 0%, rgba(255,255,255,0) 72%)',
  },
  emerald: {
    bg: 'linear-gradient(135deg, #F4FAF6 0%, #DCEEE3 55%, #CAE3D3 100%)',
    badgeBg: 'rgba(46, 125, 91, 0.1)',
    aura: 'radial-gradient(circle, rgba(46,125,91,0.18) 0%, rgba(255,255,255,0) 72%)',
  },
};

export function getBannerThemeTokens(themeKey: BannerGradientTheme | string) {
  return (
    THEME_GRADIENTS[(themeKey as BannerGradientTheme) || 'rose'] ||
    THEME_GRADIENTS.rose
  );
}

export const heroSectionStyles: SxProps<Theme> = {
  py: { xs: 2, sm: 3.5, md: 4.5 },
};

export const flipPerspectiveStyles: SxProps<Theme> = {
  perspective: '1600px',
  width: '100%',
};

export const getFlipInnerStyles = (isFlipped: boolean): SxProps<Theme> => ({
  display: 'grid',
  gridTemplateColumns: '1fr',
  transformStyle: 'preserve-3d',
  transition: 'transform 0.7s cubic-bezier(0.22, 1, 0.36, 1)',
  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
});

export const getFrontFaceStyles = (
  themeKey: BannerGradientTheme
): SxProps<Theme> => {
  const palette = getBannerThemeTokens(themeKey);
  return {
    gridRow: 1,
    gridColumn: 1,
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
    borderRadius: tokens.radii.cardSurface,
    background: palette.bg,
    border: '1px solid rgba(181, 72, 93, 0.14)',
    p: { xs: 2.5, sm: 4.5, md: 6 },
    minHeight: { xs: 420, sm: 430, md: 470 },
    display: 'flex',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: '0 20px 45px rgba(42, 30, 30, 0.08)',
  };
};

export const backFaceStyles: SxProps<Theme> = {
  gridRow: 1,
  gridColumn: 1,
  backfaceVisibility: 'hidden',
  WebkitBackfaceVisibility: 'hidden',
  transform: 'rotateY(180deg)',
  borderRadius: tokens.radii.cardSurface,
  background: 'linear-gradient(135deg, #2A1E1E 0%, #43282D 55%, #5D313C 100%)',
  color: '#FFFFFF',
  p: { xs: 2.5, sm: 4.5, md: 6 },
  minHeight: { xs: 420, sm: 430, md: 470 },
  display: 'flex',
  alignItems: 'center',
  position: 'relative',
  overflow: 'hidden',
  boxShadow: '0 20px 45px rgba(42, 30, 30, 0.16)',
};

export const badgeStyles = (themeKey: BannerGradientTheme): SxProps<Theme> => ({
  display: 'inline-block',
  px: 1.5,
  py: 0.6,
  borderRadius: '999px',
  backgroundColor: getBannerThemeTokens(themeKey).badgeBg,
  color: 'primary.dark',
  fontWeight: 700,
  letterSpacing: '0.1em',
  fontSize: { xs: '0.6875rem', sm: '0.75rem' },
  mb: { xs: 1.5, md: 2 },
});

export const titleStyles: SxProps<Theme> = {
  fontFamily: 'var(--font-fraunces), serif',
  fontSize: { xs: '1.875rem', sm: '2.75rem', md: '3.5rem' },
  fontWeight: 500,
  lineHeight: 1.12,
  letterSpacing: '-0.025em',
  color: 'text.primary',
  mb: { xs: 1.5, md: 2 },
  whiteSpace: 'pre-line',
};

export const subtitleStyles: SxProps<Theme> = {
  color: 'text.secondary',
  fontSize: { xs: '0.9375rem', sm: '1.0625rem' },
  lineHeight: 1.6,
  mb: { xs: 2.5, md: 3.5 },
  maxWidth: 500,
};

export const mediaFrameStyles = (
  themeKey: BannerGradientTheme
): SxProps<Theme> => ({
  position: 'relative',
  width: '100%',
  height: { xs: 210, sm: 290, md: 360 },
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  '&::before': {
    content: '""',
    position: 'absolute',
    width: { xs: 200, sm: 280, md: 340 },
    height: { xs: 200, sm: 280, md: 340 },
    borderRadius: '50%',
    background: getBannerThemeTokens(themeKey).aura,
    pointerEvents: 'none',
  },
});

export const controlsRowStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  mt: 2,
  px: { xs: 0.5, sm: 1 },
  gap: 1.5,
};

export const arrowBtnStyles: SxProps<Theme> = {
  minWidth: 44,
  minHeight: 44,
  borderRadius: '50%',
  border: '1px solid',
  borderColor: 'divider',
  backgroundColor: '#FFFFFF',
  color: 'text.primary',
  '&:hover': {
    backgroundColor: 'blushSurface',
    borderColor: 'primary.main',
  },
};

export const dotsRowStyles: SxProps<Theme> = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 1,
};

export const getDotStyles = (active: boolean): SxProps<Theme> => ({
  width: active ? 26 : 10,
  height: 10,
  borderRadius: '999px',
  border: 'none',
  padding: 0,
  cursor: 'pointer',
  backgroundColor: active ? 'primary.main' : 'rgba(42, 30, 30, 0.2)',
  transition: 'all 0.25s ease',
});
