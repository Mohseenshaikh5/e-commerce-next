import { SxProps, Theme } from '@mui/material';
import { tokens } from '@/theme/tokens';

export const adminCouponsViewStyles: Record<string, SxProps<Theme>> = {
  root: {
    maxWidth: 1280,
    mx: 'auto',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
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
  createBtn: {
    borderRadius: '999px',
    px: 3,
    fontWeight: 600,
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
  codeCell: {
    fontWeight: 700,
    fontFamily: 'monospace',
    fontSize: '0.9375rem',
  },
  discountCell: {
    fontWeight: 600,
    color: 'success.main',
  },
  modalPaper: {
    borderRadius: 4,
    p: 1.5,
    maxWidth: 460,
    width: '100%',
  },
  modalTitle: {
    fontFamily: 'var(--font-fraunces), serif',
    fontWeight: 600,
  },
  modalContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: 2,
  },
  modalActions: {
    px: 3,
    pb: 2,
  },
};

