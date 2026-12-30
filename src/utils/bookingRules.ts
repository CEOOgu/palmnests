import { Booking, HotelExpense, Room } from '../types';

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
  // 5% standard tourism/service levy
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
      balanceDueAtHotel: totalAmount,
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
 * Evaluates cancellation refund according to Palmnests policy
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
  if (booking.paymentMethod === 'hold_fee_pay_at_hotel') {
    return {
      eligible: false,
      refundAmount: 0,
      refundType: 'none',
      policyNote: 'The ₦2,500 secure-hold fee is strictly non-refundable.',
    };
  }

  if (
    booking.status === 'hold_expired' ||
    booking.status === 'checked_in' ||
    booking.status === 'completed'
  ) {
    return {
      eligible: false,
      refundAmount: 0,
      refundType: 'none',
      policyNote: 'Cannot cancel a stay that is already active, expired, or completed.',
    };
  }

  const checkInDateObj = new Date(`${booking.checkInDate}T14:00:00+01:00`);
  const checkInMs = checkInDateObj.getTime();
  const diffHours = (checkInMs - currentTimestampMs) / (1000 * 60 * 60);

  if (diffHours >= 24) {
    return {
      eligible: true,
      refundAmount: booking.amountPaid,
      refundType: 'full',
      policyNote: `Eligible for 100% full refund (cancelled ${Math.round(diffHours)} hours prior to check-in).`,
    };
  } else if (diffHours > 0) {
    const partialAmount = Math.round(booking.amountPaid * 0.7);
    return {
      eligible: true,
      refundAmount: partialAmount,
      refundType: 'partial',
      policyNote: 'Cancelled within 24 hours of check-in: 70% partial refund issued per policy.',
    };
  } else {
    return {
      eligible: false,
      refundAmount: 0,
      refundType: 'none',
      policyNote: 'Check-in time has already passed. Stays are non-refundable after scheduled arrival.',
    };
  }
}

/**
 * Calculates platform commission and hotel owner payout (10% to 15%)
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

/**
 * Generates a clean multi-city Palmnests Booking Number (e.g., PN-84920)
 */
export function generateBookingNumber(randomNumber?: number): string {
  const num =
    typeof randomNumber === 'number'
      ? Math.floor(10000 + (Math.abs(randomNumber) % 90000))
      : Math.floor(10000 + Math.random() * 90000);
  return `PN-${num}`;
}

/**
 * Sorts records so Sponsored / Paid Boost items automatically float to the top
 */
export function sortSponsoredFirst<T extends { isSponsored?: boolean }>(
  items: T[],
  secondaryCompare?: (a: T, b: T) => number
): T[] {
  return [...items].sort((a, b) => {
    const sponDiff = Number(Boolean(b.isSponsored)) - Number(Boolean(a.isSponsored));
    if (sponDiff !== 0) return sponDiff;
    return secondaryCompare ? secondaryCompare(a, b) : 0;
  });
}

/**
 * Strict multi-tenant isolation helper scoped by hotel_id
 */
export function filterByHotelTenant<T extends { hotel_id: string }>(
  records: T[],
  hotelId: string
): T[] {
  return records.filter((rec) => rec.hotel_id === hotelId);
}

/**
 * Verifies a One-Time QR Code / Booking Number at Front Desk.
 * Enforces tenant isolation (hotel_id) and single-use invalidation (qrUsed).
 */
export function verifyOneTimeQr(
  booking: Booking | undefined,
  deskHotelId: string
): {
  status: 'not_found' | 'wrong_hotel' | 'already_used' | 'cancelled' | 'valid';
  message: string;
} {
  if (!booking) {
    return {
      status: 'not_found',
      message: 'Booking number or QR token was not found in Palmnests reservations.',
    };
  }
  if (booking.hotel_id !== deskHotelId) {
    return {
      status: 'wrong_hotel',
      message: `Access denied: reservation ${booking.bookingCode} belongs to a different property.`,
    };
  }
  if (booking.qrUsed || booking.status === 'checked_in') {
    return {
      status: 'already_used',
      message: `QR Code Already Used / Expired — ${booking.bookingCode} was already redeemed for check-in.`,
    };
  }
  if (booking.status === 'cancelled' || booking.status === 'refunded') {
    return {
      status: 'cancelled',
      message: `Reservation ${booking.bookingCode} was cancelled and cannot be checked in.`,
    };
  }
  return {
    status: 'valid',
    message: `Valid one-time QR for ${booking.userName} (${booking.roomName}). Ready to approve check-in.`,
  };
}

/**
 * Shared live calendar availability across both App and Walk-In bookings.
 */
export function getRoomAvailableUnits(
  room: Pick<Room, 'id' | 'totalInventory' | 'blockedDates'>,
  bookings: Pick<Booking, 'roomId' | 'checkInDate' | 'checkOutDate' | 'status'>[],
  dateIso: string
): number {
  if (room.blockedDates.includes(dateIso)) {
    return 0;
  }
  const activeCount = bookings.filter((b) => {
    if (b.roomId !== room.id) return false;
    if (
      b.status === 'cancelled' ||
      b.status === 'refunded' ||
      b.status === 'hold_expired' ||
      b.status === 'completed'
    ) {
      return false;
    }
    // Occupies nights from checkInDate (inclusive) up to checkOutDate (exclusive), or exact checkInDate match
    return dateIso >= b.checkInDate && (dateIso < b.checkOutDate || dateIso === b.checkInDate);
  }).length;

  return Math.max(0, room.totalInventory - activeCount);
}

export type AnalyticsTimeframe = 'daily' | 'weekly' | 'monthly' | 'yearly';

/**
 * Computes tenant-isolated Hotel Owner analytics:
 * App vs Walk-In split, Gross Earnings, Expenses, Net Profit, Rooms Booked.
 */
export function calculateHotelAnalytics(
  bookings: Booking[],
  expenses: HotelExpense[],
  hotelId: string,
  timeframe: AnalyticsTimeframe,
  referenceDateIso: string = new Date().toISOString().split('T')[0],
  yearFilter?: number
) {
  const refDate = new Date(`${referenceDateIso}T12:00:00Z`);
  const refMs = refDate.getTime();

  const matchesWindow = (dateStr: string) => {
    const dStr = dateStr.split('T')[0];
    const d = new Date(`${dStr}T12:00:00Z`);
    if (isNaN(d.getTime())) return false;
    if (yearFilter && d.getUTCFullYear() !== yearFilter) return false;

    const diffDays = (refMs - d.getTime()) / (1000 * 60 * 60 * 24);
    if (timeframe === 'daily') return Math.abs(diffDays) <= 1;
    if (timeframe === 'weekly') return diffDays >= -7 && diffDays <= 7;
    if (timeframe === 'monthly') {
      return (
        d.getUTCFullYear() === refDate.getUTCFullYear() &&
        d.getUTCMonth() === refDate.getUTCMonth()
      );
    }
    // yearly (5-year archive filterable)
    return yearFilter ? d.getUTCFullYear() === yearFilter : true;
  };

  const hotelBookings = filterByHotelTenant(bookings, hotelId).filter(
    (b) =>
      b.status !== 'cancelled' &&
      b.status !== 'refunded' &&
      matchesWindow(b.checkInDate || b.createdAt)
  );

  const hotelExpenses = filterByHotelTenant(expenses, hotelId).filter((e) =>
    matchesWindow(e.date)
  );

  const appBookings = hotelBookings.filter((b) => b.source === 'app');
  const walkInBookings = hotelBookings.filter((b) => b.source === 'walk_in');

  const appRevenue = appBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const walkInRevenue = walkInBookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const grossEarnings = appRevenue + walkInRevenue;
  const totalExpenses = hotelExpenses.reduce((sum, e) => sum + e.amount, 0);
  const netProfit = grossEarnings - totalExpenses;

  return {
    totalRoomsBooked: hotelBookings.length,
    appBookingsCount: appBookings.length,
    walkInBookingsCount: walkInBookings.length,
    appRevenue,
    walkInRevenue,
    grossEarnings,
    totalExpenses,
    netProfit,
  };
}
