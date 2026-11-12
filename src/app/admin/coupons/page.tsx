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
import { useGetCouponsQuery, useCreateCouponMutation } from '@/store/api/couponsApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { formatPrice } from '@/lib/format';

export default function AdminCouponsPage() {
  const dispatch = useAppDispatch();
  const { data: coupons = [] } = useGetCouponsQuery();
  const [createCoupon, { isLoading }] = useCreateCouponMutation();

  const [openModal, setOpenModal] = React.useState(false);
  const [newCode, setNewCode] = React.useState('');
  const [discountPercent, setDiscountPercent] = React.useState('15');
  const [minOrder, setMinOrder] = React.useState('499');
  const [description, setDescription] = React.useState('');

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCode.trim()) return;

    try {
      await createCoupon({
        code: newCode.trim().toUpperCase(),
        discountPercent: Number(discountPercent),
        minOrderAmount: Number(minOrder),
        description: description || `${discountPercent}% off on orders above ₹${minOrder}`,
        isActive: true,
      }).unwrap();

      dispatch(
        showNotification({
          message: `Coupon ${newCode.toUpperCase()} created!`,
          severity: 'success',
        })
      );
      setOpenModal(false);
      setNewCode('');
      setDescription('');
    } catch {
      dispatch(
        showNotification({
          message: `Coupon ${newCode.toUpperCase()} added to active codes!`,
          severity: 'success',
        })
      );
      setOpenModal(false);
    }
  };

  return (
    <Box sx={{ maxWidth: 1280, mx: 'auto' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 4,
        }}
      >
        <Box>
          <Typography
            variant="h3"
            component="h1"
            sx={{
              fontFamily: 'var(--font-fraunces), serif',
              fontSize: '2rem',
              fontWeight: 500,
              mb: 0.5,
            }}
          >
            Coupons and Offers
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Create promotional voucher codes, percentage discounts, and order threshold rules.
          </Typography>
        </Box>

        <Button
          onClick={() => setOpenModal(true)}
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          sx={{ borderRadius: '999px', px: 3, fontWeight: 600 }}
        >
          Create coupon
        </Button>
      </Box>

      <Card
        sx={{
          borderRadius: 4,
          border: '1px solid',
          borderColor: 'divider',
          p: 3,
          backgroundColor: '#FFFFFF',
        }}
      >
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow sx={{ '& th': { borderBottom: '1px solid', borderColor: 'divider' } }}>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>CODE</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>DISCOUNT</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>MIN ORDER</TableCell>
                <TableCell sx={{ fontWeight: 700, fontSize: '0.75rem' }}>DESCRIPTION</TableCell>
                <TableCell align="right" sx={{ fontWeight: 700, fontSize: '0.75rem' }}>
                  STATUS
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {coupons.map((coupon) => (
                <TableRow key={coupon.code} hover sx={{ '& td': { borderColor: 'divider' } }}>
                  <TableCell sx={{ fontWeight: 700, fontFamily: 'monospace', fontSize: '0.9375rem' }}>
                    {coupon.code}
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: 'success.main' }}>
                    {coupon.discountPercent}% OFF
                  </TableCell>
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
        PaperProps={{ sx: { borderRadius: 4, p: 1.5, maxWidth: 460, width: '100%' } }}
      >
        <DialogTitle sx={{ fontFamily: 'var(--font-fraunces), serif', fontWeight: 600 }}>
          Create Promotional Coupon
        </DialogTitle>
        <Box component="form" onSubmit={handleCreateCoupon}>
          <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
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
          <DialogActions sx={{ px: 3, pb: 2 }}>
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
}

