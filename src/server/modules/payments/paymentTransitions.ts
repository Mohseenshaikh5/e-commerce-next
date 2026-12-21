export type PaymentStatusLiteral =
  | 'CREATED'
  | 'PENDING'
  | 'AUTHORIZED'
  | 'CAPTURED'
  | 'FAILED'
  | 'REFUNDED';

export type RefundStatusLiteral =
  | 'NONE'
  | 'INITIATED'
  | 'PROCESSED'
  | 'FAILED'
  | 'PARTIAL';

export type PaymentMethodLiteral = 'UPI' | 'CARD' | 'NETBANKING' | 'COD';

const TERMINAL_IMMUTABLE_STATES = new Set<PaymentStatusLiteral>(['REFUNDED']);
const POST_CAPTURE_STATES = new Set<PaymentStatusLiteral>(['CAPTURED', 'REFUNDED']);

/**
 * Guards monotonic payment status transitions so delayed or out-of-order
 * webhooks/reconciliation checks never regress a CAPTURED or REFUNDED payment.
 */
export function shouldTransitionPaymentStatus(
  current: PaymentStatusLiteral,
  next: PaymentStatusLiteral
): boolean {
  if (current === next) {
    return false;
  }

  if (TERMINAL_IMMUTABLE_STATES.has(current)) {
    return false;
  }

  if (current === 'CAPTURED') {
    return next === 'REFUNDED';
  }

  if (next === 'CREATED') {
    return false;
  }

  if (current === 'AUTHORIZED' && next === 'PENDING') {
    return false;
  }

  if (current === 'FAILED' && next === 'PENDING') {
    return false;
  }

  return true;
}

export function applyMonotonicPaymentStatus(
  current: PaymentStatusLiteral,
  next: PaymentStatusLiteral
): PaymentStatusLiteral {
  return shouldTransitionPaymentStatus(current, next) ? next : current;
}

export function isIntentExpired(expiresAt: Date | string, now: Date = new Date()): boolean {
  const expiryTime = expiresAt instanceof Date ? expiresAt.getTime() : new Date(expiresAt).getTime();
  return Number.isFinite(expiryTime) && expiryTime <= now.getTime();
}

export interface RefundEligibilityInput {
  paymentMethod: PaymentMethodLiteral;
  paymentStatus: PaymentStatusLiteral;
  hasRazorpayPaymentId: boolean;
  totalAmountPaise: number;
  alreadyRefundedPaise: number;
  requestedAmountPaise?: number;
}

export interface RefundEligibilityResult {
  eligible: boolean;
  reason?: string;
  refundAmountPaise: number;
  isFullRefund: boolean;
}

export function evaluateRefundEligibility(
  input: RefundEligibilityInput
): RefundEligibilityResult {
  if (input.paymentMethod === 'COD') {
    return {
      eligible: false,
      reason: 'Cash on Delivery payments cannot be refunded via Razorpay.',
      refundAmountPaise: 0,
      isFullRefund: false,
    };
  }

  if (input.paymentStatus === 'REFUNDED') {
    return {
      eligible: false,
      reason: 'Payment has already been fully refunded.',
      refundAmountPaise: 0,
      isFullRefund: false,
    };
  }

  if (input.paymentStatus !== 'CAPTURED') {
    return {
      eligible: false,
      reason: `Only CAPTURED payments can be refunded (current status: ${input.paymentStatus}).`,
      refundAmountPaise: 0,
      isFullRefund: false,
    };
  }

  if (!input.hasRazorpayPaymentId) {
    return {
      eligible: false,
      reason: 'Razorpay Payment ID is missing for this payment record.',
      refundAmountPaise: 0,
      isFullRefund: false,
    };
  }

  const remainingPaise = Math.max(0, input.totalAmountPaise - input.alreadyRefundedPaise);
  if (remainingPaise <= 0) {
    return {
      eligible: false,
      reason: 'No refundable balance remains on this payment.',
      refundAmountPaise: 0,
      isFullRefund: false,
    };
  }

  const requested =
    input.requestedAmountPaise !== undefined ? Math.round(input.requestedAmountPaise) : remainingPaise;

  if (!Number.isFinite(requested) || requested <= 0) {
    return {
      eligible: false,
      reason: 'Refund amount must be greater than zero.',
      refundAmountPaise: 0,
      isFullRefund: false,
    };
  }

  if (requested > remainingPaise) {
    return {
      eligible: false,
      reason: `Requested refund (${(requested / 100).toFixed(2)} INR) exceeds remaining captured balance (${(remainingPaise / 100).toFixed(2)} INR).`,
      refundAmountPaise: 0,
      isFullRefund: false,
    };
  }

  return {
    eligible: true,
    refundAmountPaise: requested,
    isFullRefund: requested === remainingPaise && input.alreadyRefundedPaise + requested >= input.totalAmountPaise,
  };
}

export function deriveRefundStatusFromTotals(
  totalAmountPaise: number,
  processedRefundedPaise: number,
  hasPendingInitiatedRefund: boolean,
  hasOnlyFailedRefunds: boolean
): { paymentStatus: PaymentStatusLiteral; refundStatus: RefundStatusLiteral } {
  if (processedRefundedPaise >= totalAmountPaise && totalAmountPaise > 0) {
    return {
      paymentStatus: 'REFUNDED',
      refundStatus: 'PROCESSED',
    };
  }

  if (processedRefundedPaise > 0) {
    return {
      paymentStatus: 'CAPTURED',
      refundStatus: 'PARTIAL',
    };
  }

  if (hasPendingInitiatedRefund) {
    return {
      paymentStatus: 'CAPTURED',
      refundStatus: 'INITIATED',
    };
  }

  if (hasOnlyFailedRefunds) {
    return {
      paymentStatus: 'CAPTURED',
      refundStatus: 'FAILED',
    };
  }

  return {
    paymentStatus: 'CAPTURED',
    refundStatus: 'NONE',
  };
}

export function isPaymentCapturedOrBeyond(status: PaymentStatusLiteral): boolean {
  return POST_CAPTURE_STATES.has(status);
}
