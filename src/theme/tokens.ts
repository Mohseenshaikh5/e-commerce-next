export const tokens = {
  colors: {
    ink: '#2A1E1E',
    rose: '#B5485D',
    roseDark: '#9A3A4D',
    roseLight: '#F5EBEB',
    blushBg: '#FBF4F1',
    blushSurface: '#F3E1DC',
    border: '#E3CFC7',
    borderDark: '#D9C2BA',
    mutedText: '#6B5A57',
    success: '#4C6657',
    successBg: '#E0ECE3',
    goldAccent: '#B8935A',
    goldAccentLight: '#FDF6E9',
    white: '#FFFFFF',
  },
  tints: {
    blush: '#F3E1DC',
    warmSand: '#EFE3D2',
    sageGreen: '#E5E7DC',
    softPink: '#F0DDE0',
    dustyAlmond: '#EAD9CF',
  },
  status: {
    pending: {
      bg: '#FBEBC8',
      text: '#8A5A00',
    },
    shipped: {
      bg: '#DCEAF2',
      text: '#2F5D7A',
    },
    delivered: {
      bg: '#E0ECE3',
      text: '#4C6657',
    },
    cancelled: {
      bg: '#F6DADD',
      text: '#9A2E3B',
    },
  },
  radii: {
    sm: '8px',
    md: '14px',
    card: '24px',
    cardLg: '28px',
    cardSurface: '1px',
    pill: '26px',
    full: '9999px',
  },
  fonts: {
    heading: 'var(--font-fraunces), serif',
    body: 'var(--font-dm-sans), sans-serif',
  },
  shadows: {
    soft: '0 4px 20px rgba(42, 30, 30, 0.06)',
    medium: '0 8px 30px rgba(42, 30, 30, 0.08)',
    hover: '0 12px 36px rgba(42, 30, 30, 0.12)',
  },
} as const;

export type DesignTokens = typeof tokens;

