'use client';

import * as React from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import { Order } from '@/types/order';
import { formatDate, formatPrice } from '@/lib/format';
import { useInitiateOrderRefundMutation } from '@/store/api/ordersApi';
import { useAppDispatch } from '@/store/hooks';
import { showNotification } from '@/features/ui/uiSlice';
import { StatusChip } from '../StatusChip';

export interface OrderDetailDialogProps {
  order: Order | null;
  onClose: () => void;
}

export const OrderDetailDialog: React.FC<OrderDetailDialogProps> = ({
  order,
  onClose,
}) => {
  const dispatch = useAppDispatch();
  const [initiateRefund, { isLoading: isRefunding }] =
    useInitiateOrderRefundMutation();

  const [isPartialMode, setIsPartialMode] = React.useState(false);
  const [partialAmount, setPartialAmount] = React.useState('');
  const [refundReason, setRefundReason] = React.useState('');
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  React.useEffect(() => {
    setIsPartialMode(false);
    setPartialAmount('');
    setRefundReason('');
    setConfirmOpen(false);
  }, [order?.id]);

  if (!order) {
    return null;
  }

  const payment = order.paymentInfo;
  const paymentStatus = payment?.status || order.paymentStatus || 'PENDING';
  const refundStatus = payment?.refundStatus || 'NONE';
  const paidAmount = payment?.amount ?? order.total;
  const refundedAmount = payment?.refundedAmount ?? 0;
  const remainingRefundable = Math.max(0, paidAmount - refundedAmount);
  const hasPendingRefund =
    payment?.refunds?.some((r) => r.status === 'INITIATED') ?? false;

  const isEligibleForRefund =
    order.paymentMethod === 'upi' &&
    paymentStatus === 'CAPTURED' &&
    remainingRefundable > 0 &&
    !hasPendingRefund &&
    Boolean(payment?.razorpayPaymentId);

  const parsedPartial = Number(partialAmount);
  const isAmountValid =
    !isPartialMode ||
    (Number.isFinite(parsedPartial) &&
      parsedPartial > 0 &&
      parsedPartial <= remainingRefundable);

  const handleConfirmRefund = async () => {
    if (!isEligibleForRefund || !isAmountValid) return;

    try {
      await initiateRefund({
        orderId: order.id,
        amountRupees: isPartialMode ? parsedPartial : undefined,
        reason: refundReason.trim() || undefined,
      }).unwrap();

      setConfirmOpen(false);
      setIsPartialMode(false);
      setPartialAmount('');
      setRefundReason('');
      dispatch(
        showNotification({
          message: `Refund request submitted for ${order.id}.`,
          severity: 'success',
        })
      );
    } catch (err: unknown) {
      const errObj = err as { data?: { error?: { message?: string } } };
      dispatch(
        showNotification({
          message:
            errObj?.data?.error?.message ||
            'Unable to process refund. Please verify Razorpay status.',
          severity: 'error',
        })
      );
    }
  };

  return (
    <Dialog
      open={Boolean(order)}
      onClose={onClose}
      fullWidth
      maxWidth="md"
      PaperProps={{ sx: { borderRadius: 4, p: { xs: 0.5, sm: 1.5 } } }}
    >
      <DialogTitle
        sx={{
          fontFamily: 'var(--font-fraunces), serif',
          fontWeight: 600,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          flexWrap: 'wrap',
        }}
      >
        <span>Order Details {order.id}</span>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <StatusChip status={order.status} />
          <StatusChip status={paymentStatus} />
        </Box>
      </DialogTitle>

      <DialogContent sx={{ py: 2 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Customer & Shipping */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' },
              gap: 2,
            }}
          >
            <Box>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontWeight: 700 }}
              >
                CUSTOMER & CONTACT
              </Typography>
              <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.5 }}>
                {order.customer.fullName}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {order.customer.email}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {order.customer.phone}
              </Typography>
            </Box>

            <Box>
              <Typography
                variant="caption"
                sx={{ color: 'text.secondary', fontWeight: 700 }}
              >
                SHIPPING ADDRESS
              </Typography>
              <Typography variant="body2" sx={{ mt: 0.5 }}>
                {order.shippingAddress.addressLine1}
                {order.shippingAddress.addressLine2 &&
                  `, ${order.shippingAddress.addressLine2}`}
              </Typography>
              <Typography variant="body2">
                {order.shippingAddress.city}, {order.shippingAddress.state} –{' '}
                {order.shippingAddress.pincode}
              </Typography>
            </Box>
          </Box>

          <Divider />

          {/* Items Ordered */}
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontWeight: 700,
                mb: 1,
                display: 'block',
              }}
            >
              ITEMS ORDERED ({order.itemCount})
            </Typography>
            {order.items.map((it) => (
              <Box
                key={it.id}
                sx={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  py: 0.75,
                }}
              >
                <Typography variant="body2">
                  {it.quantity}x {it.name} {it.shade && `(${it.shade.name})`}
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {formatPrice(it.price * it.quantity)}
                </Typography>
              </Box>
            ))}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                pt: 1.5,
                mt: 1,
                borderTop: '1px dashed',
                borderColor: 'divider',
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Order Total {order.couponCode ? `(Coupon: ${order.couponCode})` : ''}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {formatPrice(order.total)}
              </Typography>
            </Box>
          </Box>

          <Divider />

          {/* Payment Details */}
          <Box>
            <Typography
              variant="caption"
              sx={{
                color: 'text.secondary',
                fontWeight: 700,
                mb: 1.5,
                display: 'block',
              }}
            >
              PAYMENT INFORMATION
            </Typography>

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)' },
                gap: 1.5,
                p: 2,
                borderRadius: 3,
                backgroundColor: 'background.default',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Payment Method & Status
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <Typography variant="body2" fontWeight={600}>
                    {payment?.methodDisplay || order.paymentMethodDisplay}
                  </Typography>
                  <StatusChip status={paymentStatus} />
                </Box>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Refund Status
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 0.5 }}>
                  <StatusChip status={refundStatus} />
                  {refundedAmount > 0 && (
                    <Typography variant="caption" color="text.secondary">
                      ({formatPrice(refundedAmount)} refunded)
                    </Typography>
                  )}
                </Box>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Razorpay Order ID
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}
                >
                  {payment?.razorpayOrderId || '—'}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Razorpay Payment ID
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ fontFamily: 'monospace', wordBreak: 'break-all' }}
                >
                  {payment?.razorpayPaymentId || '—'}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Payment Amount
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {formatPrice(paidAmount)}
                </Typography>
              </Box>

              <Box>
                <Typography variant="caption" color="text.secondary" display="block">
                  Transaction / Captured Date
                </Typography>
                <Typography variant="body2">
                  {formatDate(payment?.capturedAt || payment?.createdAt || order.createdAt)}
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Refund Controls (Admin) */}
          {order.paymentMethod === 'upi' && (
            <Box
              sx={{
                p: 2,
                borderRadius: 3,
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 700,
                  mb: 1,
                  display: 'block',
                }}
              >
                REFUND MANAGEMENT
              </Typography>

              {!isEligibleForRefund ? (
                <Alert severity="info" sx={{ borderRadius: 2 }}>
                  {paymentStatus === 'REFUNDED' || remainingRefundable <= 0
                    ? 'This payment has been fully refunded.'
                    : hasPendingRefund
                      ? 'A refund is currently in INITIATED state and awaiting confirmation from Razorpay.'
                      : `Refund is unavailable for payments in "${paymentStatus}" state.`}
                </Alert>
              ) : (
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                  <Box
                    sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Typography variant="body2">
                      Refundable balance:{' '}
                      <strong>{formatPrice(remainingRefundable)}</strong>
                    </Typography>
                    <FormControlLabel
                      control={
                        <Switch
                          size="small"
                          checked={isPartialMode}
                          onChange={(e) => setIsPartialMode(e.target.checked)}
                        />
                      }
                      label={
                        <Typography variant="body2">Partial Refund</Typography>
                      }
                    />
                  </Box>

                  {isPartialMode && (
                    <TextField
                      size="small"
                      type="number"
                      label={`Refund Amount (INR, max ${remainingRefundable})`}
                      value={partialAmount}
                      onChange={(e) => setPartialAmount(e.target.value)}
                      error={Boolean(partialAmount) && !isAmountValid}
                      helperText={
                        Boolean(partialAmount) && !isAmountValid
                          ? `Enter an amount between 1 and ${remainingRefundable}`
                          : undefined
                      }
                      inputProps={{ min: 1, max: remainingRefundable, step: 1 }}
                      fullWidth
                    />
                  )}

                  <TextField
                    size="small"
                    label="Refund Reason (optional)"
                    value={refundReason}
                    onChange={(e) => setRefundReason(e.target.value)}
                    placeholder="e.g. Customer cancelled before dispatch / damaged item"
                    fullWidth
                  />

                  {!confirmOpen ? (
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <Button
                        variant="outlined"
                        color="error"
                        disabled={!isAmountValid || isRefunding}
                        onClick={() => setConfirmOpen(true)}
                      >
                        {isPartialMode
                          ? `Issue Partial Refund`
                          : `Refund Full Amount (${formatPrice(remainingRefundable)})`}
                      </Button>
                    </Box>
                  ) : (
                    <Alert
                      severity="warning"
                      action={
                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            size="small"
                            color="inherit"
                            disabled={isRefunding}
                            onClick={() => setConfirmOpen(false)}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="small"
                            variant="contained"
                            color="error"
                            disabled={isRefunding || !isAmountValid}
                            onClick={handleConfirmRefund}
                            startIcon={
                              isRefunding ? (
                                <CircularProgress size={14} color="inherit" />
                              ) : undefined
                            }
                          >
                            Confirm Refund
                          </Button>
                        </Box>
                      }
                    >
                      Confirm Razorpay refund of{' '}
                      <strong>
                        {formatPrice(
                          isPartialMode ? parsedPartial || 0 : remainingRefundable
                        )}
                      </strong>
                      ?
                    </Alert>
                  )}
                </Box>
              )}
            </Box>
          )}

          {/* Refund History */}
          {payment && payment.refunds.length > 0 && (
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 700,
                  mb: 1,
                  display: 'block',
                }}
              >
                REFUND HISTORY ({payment.refunds.length})
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {payment.refunds.map((ref) => (
                  <Box
                    key={ref.id}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      border: '1px solid',
                      borderColor: 'divider',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Typography
                        variant="body2"
                        sx={{ fontFamily: 'monospace', fontWeight: 600 }}
                      >
                        {ref.razorpayRefundId}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {formatDate(ref.createdAt)}
                        {ref.reason ? ` · ${ref.reason}` : ''}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2" fontWeight={700}>
                        {formatPrice(ref.amount)}
                      </Typography>
                      <StatusChip status={ref.status} />
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          {/* Payment Transaction History */}
          {payment && payment.transactions.length > 0 && (
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: 'text.secondary',
                  fontWeight: 700,
                  mb: 1,
                  display: 'block',
                }}
              >
                PAYMENT TRANSACTION LOGS ({payment.transactions.length})
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 0.75,
                  maxHeight: 200,
                  overflowY: 'auto',
                }}
              >
                {payment.transactions.map((tx) => (
                  <Box
                    key={tx.id}
                    sx={{
                      px: 1.5,
                      py: 1,
                      borderRadius: 2,
                      backgroundColor: 'background.default',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Box>
                      <Typography variant="caption" fontWeight={700} display="block">
                        {tx.eventType}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ fontFamily: 'monospace' }}
                      >
                        {tx.gatewayReference || '—'} · {formatDate(tx.createdAt)}
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      {tx.amount !== undefined && (
                        <Typography variant="caption" fontWeight={600}>
                          {formatPrice(tx.amount)}
                        </Typography>
                      )}
                      <StatusChip status={tx.status} />
                    </Box>
                  </Box>
                ))}
              </Box>
            </Box>
          )}
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onClose} variant="contained" color="secondary">
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
