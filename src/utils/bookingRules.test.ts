import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePriceBreakdown,
  canUserUseHoldFee,
  evaluateCancellationRefund,
  calculateCommission,
  isRoomLockValid,
  isHoldActive,
} from './bookingRules';

test('calculatePriceBreakdown computes room rate, 5% service fee, and hold option properly', () => {
  const fullPay = calculatePriceBreakdown(20000, 2, false);
  assert.equal(fullPay.roomRateTotal, 40000);
  assert.equal(fullPay.serviceFee, 2000);
  assert.equal(fullPay.totalAmount, 42000);
  assert.equal(fullPay.amountToPayNow, 42000);
  assert.equal(fullPay.balanceDueAtHotel, 0);

  const holdOption = calculatePriceBreakdown(20000, 2, true, 2500);
  assert.equal(holdOption.roomRateTotal, 40000);
  assert.equal(holdOption.totalAmount, 42000);
  assert.equal(holdOption.amountToPayNow, 2500);
  assert.equal(holdOption.balanceDueAtHotel, 42000);
});

test('canUserUseHoldFee blocks users with 3 or more no-shows', () => {
  assert.equal(canUserUseHoldFee(0).allowed, true);
  assert.equal(canUserUseHoldFee(2).allowed, true);
  assert.equal(canUserUseHoldFee(3).allowed, false);
  assert.equal(canUserUseHoldFee(5).allowed, false);
  assert.match(canUserUseHoldFee(3).reason || '', /3 or more no-shows/);
});

test('evaluateCancellationRefund provides 100% refund >24h, 70% refund <24h, and 0% for hold fees or past check-in', () => {
  // Scenario 1: > 24 hours prior
  // Let check-in date be tomorrow + 2 days
  const futureDate = '2026-11-10';
  const checkInTimestamp = new Date('2026-11-10T14:00:00+01:00').getTime();
  const currentTimestamp48hBefore = checkInTimestamp - 48 * 60 * 60 * 1000;

  const refund48h = evaluateCancellationRefund(
    {
      checkInDate: futureDate,
      amountPaid: 50000,
      paymentMethod: 'paystack_card',
      status: 'confirmed_paid',
    },
    currentTimestamp48hBefore
  );
  assert.equal(refund48h.eligible, true);
  assert.equal(refund48h.refundAmount, 50000);
  assert.equal(refund48h.refundType, 'full');

  // Scenario 2: Within 12 hours prior to check-in (partial 70%)
  const currentTimestamp12hBefore = checkInTimestamp - 12 * 60 * 60 * 1000;
  const refund12h = evaluateCancellationRefund(
    {
      checkInDate: futureDate,
      amountPaid: 50000,
      paymentMethod: 'paystack_transfer',
      status: 'confirmed_paid',
    },
    currentTimestamp12hBefore
  );
  assert.equal(refund12h.eligible, true);
  assert.equal(refund12h.refundAmount, 35000); // 70% of 50000
  assert.equal(refund12h.refundType, 'partial');

  // Scenario 3: Hold fee is non-refundable
  const refundHold = evaluateCancellationRefund(
    {
      checkInDate: futureDate,
      amountPaid: 2500,
      paymentMethod: 'hold_fee_pay_at_hotel',
      status: 'hold_active',
    },
    currentTimestamp48hBefore
  );
  assert.equal(refundHold.eligible, false);
  assert.equal(refundHold.refundAmount, 0);

  // Scenario 4: Already past check-in time (no refund)
  const currentTimestampPast = checkInTimestamp + 2 * 60 * 60 * 1000;
  const refundPast = evaluateCancellationRefund(
    {
      checkInDate: futureDate,
      amountPaid: 50000,
      paymentMethod: 'paystack_card',
      status: 'confirmed_paid',
    },
    currentTimestampPast
  );
  assert.equal(refundPast.eligible, false);
  assert.equal(refundPast.refundAmount, 0);
});

test('calculateCommission enforces 10% to 15% bounds and calculates payouts', () => {
  // Test 10%
  const comm10 = calculateCommission(100000, 0.1);
  assert.equal(comm10.commissionAmount, 10000);
  assert.equal(comm10.ownerPayout, 90000);

  // Test 15%
  const comm15 = calculateCommission(100000, 0.15);
  assert.equal(comm15.commissionAmount, 15000);
  assert.equal(comm15.ownerPayout, 85000);

  // Test bounding out-of-range rates
  const boundedLow = calculateCommission(100000, 0.05);
  assert.equal(boundedLow.effectiveRate, 0.1);
  const boundedHigh = calculateCommission(100000, 0.25);
  assert.equal(boundedHigh.effectiveRate, 0.15);
});

test('isRoomLockValid and isHoldActive handle timestamps', () => {
  const now = 1000000;
  assert.equal(isRoomLockValid(now + 60000, now), true);
  assert.equal(isRoomLockValid(now - 1000, now), false);
  assert.equal(isHoldActive(now + 3600000, now), true);
  assert.equal(isHoldActive(now - 10, now), false);
});
