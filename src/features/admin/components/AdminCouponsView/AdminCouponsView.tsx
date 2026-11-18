'use client';

import * as React from 'react';
import {
  Box,
  Typography,
  Card,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import { formatPrice } from '@/lib/format';
import { AdminCouponsViewProps } from './AdminCouponsView.types';
import { adminCouponsViewStyles as styles } from './AdminCouponsView.styles';
import { useAdminCoupons } from './useAdminCoupons';

export const AdminCouponsView: React.FC<AdminCouponsViewProps> = () => {
  const {
    coupons,
    isLoading,
    openModal,
    setOpenModal,
    newCode,
    setNewCode,
    discountPercent,
    setDiscountPercent,
    minOrder,
    setMinOrder,
    description,
    setDescription,
    handleCreateCoupon,
  } = useAdminCoupons();

  return (
    <Box sx={styles.root}>
      <Box sx={styles.header}>
        <Box>
          <Typography variant="h3" component="h1" sx={styles.title}>
            Coupons and Offers
          </Typography>
          <Typography variant="body2" sx={styles.subtitle}>
            Create promotional voucher codes, percentage discounts, and order threshold rules.
          </Typography>
        </Box>

        <Button
          onClick={() => setOpenModal(true)}
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          sx={styles.createBtn}
        >
          Create coupon
        </Button>
      </Box>

      <Card sx={styles.card}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={styles.tableHeaderRow}>
                <TableCell sx={styles.tableHeaderCell}>CODE</TableCell>
                <TableCell sx={styles.tableHeaderCell}>DISCOUNT</TableCell>
                <TableCell sx={styles.tableHeaderCell}>MIN ORDER</TableCell>
                <TableCell sx={styles.tableHeaderCell}>DESCRIPTION</TableCell>
                <TableCell align="right" sx={styles.tableHeaderCell}>
                  STATUS
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {coupons.map((coupon) => (
                <TableRow key={coupon.code} hover sx={styles.tableBodyRow}>
                  <TableCell sx={styles.codeCell}>{coupon.code}</TableCell>
                  <TableCell sx={styles.discountCell}>{coupon.discountPercent}% OFF</TableCell>
                  <TableCell>
                    {coupon.minOrderAmount ? formatPrice(coupon.minOrderAmount) : 'None'}
                  </TableCell>
                  <TableCell>{coupon.description}</TableCell>
                  <TableCell align="right">
                    <Chip
                      label={coupon.isActive ? 'Active' : 'Disabled'}
                      size="small"
                      sx={{
                        backgroundColor: coupon.isActive ? '#E0ECE3' : '#F6DADD',
                        color: coupon.isActive ? '#4C6657' : '#9A2E3B',
                        fontWeight: 600,
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Create Coupon Modal */}
      <Dialog
        open={openModal}
        onClose={() => setOpenModal(false)}
        PaperProps={{ sx: styles.modalPaper }}
      >
        <DialogTitle sx={styles.modalTitle}>
          Create Promotional Coupon
        </DialogTitle>
        <Box component="form" onSubmit={handleCreateCoupon}>
          <DialogContent sx={styles.modalContent}>
            <TextField
              label="Coupon Code *"
              placeholder="e.g. GLOW30"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value.toUpperCase())}
              fullWidth
              size="small"
            />
            <TextField
              label="Discount Percentage (%) *"
              type="number"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              fullWidth
              size="small"
            />
            <TextField
              label="Minimum Order Amount (₹)"
              type="number"
              value={minOrder}
              onChange={(e) => setMinOrder(e.target.value)}
              fullWidth
              size="small"
            />
            <TextField
              label="Description"
              placeholder="e.g. Special festive 20% discount"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              fullWidth
              size="small"
            />
          </DialogContent>
          <DialogActions sx={styles.modalActions}>
            <Button onClick={() => setOpenModal(false)} color="inherit">
              Cancel
            </Button>
            <Button type="submit" variant="contained" color="primary" disabled={isLoading}>
              Save Coupon
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Box>
  );
};
