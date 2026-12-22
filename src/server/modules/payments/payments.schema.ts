import 'server-only';
import { z } from 'zod';
import { createOrderSchema } from '../orders/orders.schema';

export const razorpayCheckoutInputSchema = createOrderSchema.omit({
  paymentMethod: true,
});

export const verifyRazorpayPaymentSchema = z.object({
  razorpayOrderId: z.string().min(4, 'Razorpay order ID is required'),
  razorpayPaymentId: z.string().min(4, 'Razorpay payment ID is required'),
  razorpaySignature: z.string().min(10, 'Razorpay signature is required'),
  orderInput: razorpayCheckoutInputSchema.optional(),
});

export const initiateRefundSchema = z.object({
  amountRupees: z
    .number()
    .positive('Refund amount must be greater than zero')
    .max(500000, 'Refund amount exceeds single-transaction limit')
    .optional(),
  reason: z.string().trim().max(300, 'Refund reason must be under 300 characters').optional(),
});

export const reconcilePaymentsSchema = z.object({
  razorpayOrderId: z.string().trim().min(4).optional(),
  limit: z.number().int().min(1).max(100).optional(),
  dryRun: z.boolean().optional(),
});

export type RazorpayCheckoutInput = z.infer<typeof razorpayCheckoutInputSchema>;
export type VerifyRazorpayPaymentInput = z.infer<typeof verifyRazorpayPaymentSchema>;
export type InitiateRefundInput = z.infer<typeof initiateRefundSchema>;
export type ReconcilePaymentsInput = z.infer<typeof reconcilePaymentsSchema>;
