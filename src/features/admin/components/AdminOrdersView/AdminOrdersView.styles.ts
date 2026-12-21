import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const adminOrdersViewStyles: Record<string, SxProps<Theme>> = {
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
  tabs: {
    mb: 3,
    borderBottom: '1px solid',
    borderColor: 'divider',
  },
  tab: {
    fontWeight: 600,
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
  orderIdCell: {
    fontWeight: 600,
  },
  dateCell: {
    fontSize: '0.8125rem',
  },
  customerName: {
    fontWeight: 500,
  },
  customerLocation: {
    color: 'text.secondary',
  },
  amountCell: {
    fontWeight: 600,
  },
  statusSelect: {
    borderRadius: '999px',
    fontSize: '0.8125rem',
    height: 32,
  },
};

