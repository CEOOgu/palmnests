import { Booking, BookingStatus, PaymentMethod } from '../types';

/**
 * Calculates price breakdown for a booking
 */
export function calculatePriceBreakdown(
  pricePerNight: number,
  nights: number,
  isHoldOption: boolean = false,
  holdFeeFlat: number = 2500
) {
  const safeNights = Math.max(1, nights);
  const roomRateTotal = pricePerNight * safeNights;
  // 5% standard state tourism/service levy in Nigeria
  const serviceFee = Math.round(roomRateTotal * 0.05);
  const totalAmount = roomRateTotal + serviceFee;

  if (isHoldOption) {
    return {
      pricePerNight,
      nights: safeNights,
      roomRateTotal,
      serviceFee,
      totalAmount,
      amountToPayNow: holdFeeFlat,
      balanceDueAtHotel: totalAmount, // Full room amount paid on arrival at check-in
      isHoldOption: true,
      holdFeeFlat,
    };
  }

  return {
    pricePerNight,
    nights: safeNights,
    roomRateTotal,
    serviceFee,
    totalAmount,
    amountToPayNow: totalAmount,
    balanceDueAtHotel: 0,
    isHoldOption: false,
    holdFeeFlat: 0,
  };
}

/**
 * Checks if a user is eligible for the 1-hour pay-at-hotel hold fee option.
 * Repeated no-shows (>= 3) must pay in full upfront.
 */
export function canUserUseHoldFee(noShowCount: number): {
  allowed: boolean;
  reason?: string;
} {
  if (noShowCount >= 3) {
    return {
      allowed: false,
      reason: 'Accounts with 3 or more no-shows must pay in full upfront to secure reservations.',
    };
  }
  return { allowed: true };
}

/**
 * Evaluates cancellation refund according to Palmnests policy:
 * - Free cancellation up to 24 hours before check-in (100% refund).
 * - Inside 24-hour window: Partial refund (70% of amount paid).
 * - Hold fees are strictly non-refundable.
 * - No-shows receive no refund.
 */
export function evaluateCancellationRefund(
  booking: Pick<Booking, 'checkInDate' | 'amountPaid' | 'paymentMethod' | 'status'>,
  currentTimestampMs: number = Date.now()
): {
  eligible: boolean;
  refundAmount: number;
  refundType: 'full' | 'partial' | 'none';
  policyNote: string;
} {
  // If user paid hold fee, hold fee is strictly non-refundable
  if (booking.paymentMethod === 'hold_fee_pay_at_hotel') {
    return {
      eligible: false,
      refundAmount: 0,
      refundType: 'none',
      policyNote: 'The ₦2,500 secure-hold fee is strictly non-refundable.',
    };
  }

  // If already expired hold, checked in, or no-show
  if (booking.status === 'hold_expired' || booking.status === 'checked_in' || booking.status === 'completed') {
    return {
      eligible: false,
      refundAmount: 0,
      refundType: 'none',
      policyNote: 'Cannot cancel a stay that is already active, expired, or completed.',
    };
  }

  // Check check-in timestamp (14:00 check-in standard in Lafia hotels)
  const checkInDateObj = new Date(`${booking.checkInDate}T14:00:00+01:00`);
  const checkInMs = checkInDateObj.getTime();
  const diffHours = (checkInMs - currentTimestampMs) / (1000 * 60 * 60);

  if (diffHours >= 24) {
    // Free 100% refund
    return {
      eligible: true,
      refundAmount: booking.amountPaid,
      refundType: 'full',
      policyNote: `Eligible for 100% full refund (cancelled ${Math.round(diffHours)} hours prior to check-in).`,
    };
  } else if (diffHours > 0) {
    // Within 24 hours: 70% partial refund
    const partialAmount = Math.round(booking.amountPaid * 0.7);
    return {
      eligible: true,
      refundAmount: partialAmount,
      refundType: 'partial',
      policyNote: 'Cancelled within 24 hours of check-in: 70% partial refund issued per policy.',
    };
  } else {
    // Past check-in time (no-show)
    return {
      eligible: false,
      refundAmount: 0,
      refundType: 'none',
      policyNote: 'Check-in time has already passed. Stays are non-refundable after scheduled arrival.',
    };
  }
}

/**
 * Calculates platform commission and hotel owner payout
 * commissionRate: 0.10 to 0.15 (10% to 15%)
 */
export function calculateCommission(
  amount: number,
  commissionRate: number = 0.12
): {
  commissionAmount: number;
  ownerPayout: number;
  effectiveRate: number;
} {
  const boundedRate = Math.min(0.15, Math.max(0.1, commissionRate));
  const commissionAmount = Math.round(amount * boundedRate);
  const ownerPayout = Math.max(0, amount - commissionAmount);
  return {
    commissionAmount,
    ownerPayout,
    effectiveRate: boundedRate,
  };
}

/**
 * Checks if 10-minute temporary room lock is still active
 */
export function isRoomLockValid(lockExpiresAt?: number, currentMs: number = Date.now()): boolean {
  if (!lockExpiresAt) return false;
  return currentMs < lockExpiresAt;
}

/**
 * Checks if 1-hour secure hold has expired
 */
export function isHoldActive(holdExpiresAt?: number, currentMs: number = Date.now()): boolean {
  if (!holdExpiresAt) return false;
  return currentMs < holdExpiresAt;
}

/**
 * Formats Nigerian Naira currency
 */
export function formatNaira(amount: number): string {
  return new Intl.NumberFormat('en-NG', {
    style: 'currency',
    currency: 'NGN',
    maximumFractionDigits: 0,
  }).format(amount);
}
