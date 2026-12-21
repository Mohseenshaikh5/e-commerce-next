import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const adminCustomersViewStyles: Record<string, SxProps<Theme>> = {
  root: {
    maxWidth: 1280,
    mx: 'auto',
  },
  header: {
    mb: 4,
  },
  title: {
    fontFamily: 'var(--font-fraunces), serif',
    fontSize: '2rem',
    fontWeight: 500,
    mb: 0.5,
  },
  subtitle: {
    color: 'text.secondary',
  },
  card: {
    borderRadius: tokens.radii.cardSurface,
    border: '1px solid',
    borderColor: 'divider',
    p: 3,
    backgroundColor: '#FFFFFF',
  },
  tableHeaderRow: {
    '& th': { borderBottom: '1px solid', borderColor: 'divider' },
  },
  tableHeaderCell: {
    fontWeight: 700,
    fontSize: '0.75rem',
  },
  tableBodyRow: {
    '& td': { borderColor: 'divider' },
  },
  customerName: {
    fontWeight: 600,
  },
  contactPhone: {
    color: 'text.secondary',
  },
  totalSpent: {
    fontWeight: 700,
  },
};

