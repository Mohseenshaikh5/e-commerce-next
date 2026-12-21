import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const adminInventoryViewStyles: Record<string, SxProps<Theme>> = {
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
  productName: {
    fontWeight: 600,
  },
  productSubtitle: {
    color: 'text.secondary',
  },
  stockCount: {
    fontWeight: 700,
  },
  restockBtn: {
    borderRadius: '999px',
    fontSize: '0.75rem',
    height: 28,
    px: 2,
  },
};

