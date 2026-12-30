import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculatePriceBreakdown,
  canUserUseHoldFee,
  evaluateCancellationRefund,
  calculateCommission,
  isRoomLockValid,
  isHoldActive,
  generateBookingNumber,
  sortSponsoredFirst,
  filterByHotelTenant,
  verifyOneTimeQr,
  getRoomAvailableUnits,
  calculateHotelAnalytics,
} from './bookingRules';
import { Booking, HotelExpense } from '../types';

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
  assert.equal(refund12h.refundAmount, 35000);
  assert.equal(refund12h.refundType, 'partial');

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
  const comm10 = calculateCommission(100000, 0.1);
  assert.equal(comm10.commissionAmount, 10000);
  assert.equal(comm10.ownerPayout, 90000);

  const comm15 = calculateCommission(100000, 0.15);
  assert.equal(comm15.commissionAmount, 15000);
  assert.equal(comm15.ownerPayout, 85000);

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

test('sortSponsoredFirst floats sponsored listings above organic items', () => {
  const list = [
    { id: 'a', rating: 4.9, isSponsored: false },
    { id: 'b', rating: 4.5, isSponsored: true },
    { id: 'c', rating: 4.8, isSponsored: true },
  ];
  const sorted = sortSponsoredFirst(list, (a, b) => b.rating - a.rating);
  assert.deepEqual(
    sorted.map((x) => x.id),
    ['c', 'b', 'a']
  );
});

test('generateBookingNumber generates PN-XXXXX format', () => {
  const code = generateBookingNumber(74920);
  assert.match(code, /^PN-\d{5}$/);
});

test('verifyOneTimeQr enforces hotel tenant isolation and single-use invalidation', () => {
  const sample: Booking = {
    id: 'b1',
    tenant_id: 'tenant-1',
    hotel_id: 'hotel-a',
    hotelId: 'hotel-a',
    bookingCode: 'PN-84920',
    qrToken: 'QR-PN-84920',
    qrUsed: false,
    source: 'app',
    hotelName: 'Hotel A',
    hotelArea: 'GRA',
    roomId: 'r1',
    roomName: 'Suite',
    roomPhoto: '',
    userId: 'u1',
    userName: 'Ada',
    userPhone: '080',
    userEmail: 'a@b.com',
    checkInDate: '2026-12-30',
    checkOutDate: '2026-12-31',
    nights: 1,
    guests: 1,
    pricePerNight: 20000,
    roomRateTotal: 20000,
    serviceFee: 1000,
    totalAmount: 21000,
    amountPaid: 21000,
    balanceDueAtHotel: 0,
    paymentMethod: 'paystack_card',
    status: 'confirmed_paid',
    createdAt: '2026-12-30T08:00:00Z',
  };

  assert.equal(verifyOneTimeQr(sample, 'hotel-a').status, 'valid');
  assert.equal(verifyOneTimeQr(sample, 'hotel-b').status, 'wrong_hotel');

  const used = { ...sample, qrUsed: true, status: 'checked_in' as const };
  const res = verifyOneTimeQr(used, 'hotel-a');
  assert.equal(res.status, 'already_used');
  assert.match(res.message, /QR Code Already Used \/ Expired/);
});

test('getRoomAvailableUnits reflects both app and walk-in bookings on shared live calendar', () => {
  const room = { id: 'room-1', totalInventory: 3, blockedDates: ['2026-12-31'] };
  const bookings = [
    { roomId: 'room-1', checkInDate: '2026-12-30', checkOutDate: '2027-01-01', status: 'confirmed_paid' as const },
    { roomId: 'room-1', checkInDate: '2026-12-30', checkOutDate: '2026-12-31', status: 'checked_in' as const },
    { roomId: 'room-1', checkInDate: '2026-12-30', checkOutDate: '2026-12-31', status: 'cancelled' as const },
  ];

  assert.equal(getRoomAvailableUnits(room, bookings, '2026-12-30'), 1);
  assert.equal(getRoomAvailableUnits(room, bookings, '2026-12-31'), 0); // explicitly blocked
});

test('calculateHotelAnalytics isolates by hotel_id, splits App vs Walk-In, and computes Net Profit', () => {
  const bookings: Booking[] = [
    {
      id: 'b1',
      tenant_id: 't1',
      hotel_id: 'hotel-a',
      hotelId: 'hotel-a',
      bookingCode: 'PN-10001',
      qrToken: 'q1',
      qrUsed: false,
      source: 'app',
      hotelName: 'A',
      hotelArea: 'GRA',
      roomId: 'r1',
      roomName: 'Suite',
      roomPhoto: '',
      userId: 'u1',
      userName: 'G1',
      userPhone: '',
      userEmail: '',
      checkInDate: '2026-12-30',
      checkOutDate: '2026-12-31',
      nights: 1,
      guests: 1,
      pricePerNight: 30000,
      roomRateTotal: 30000,
      serviceFee: 1500,
      totalAmount: 31500,
      amountPaid: 31500,
      balanceDueAtHotel: 0,
      paymentMethod: 'paystack_card',
      status: 'confirmed_paid',
      createdAt: '2026-12-30T09:00:00Z',
    },
    {
      id: 'b2',
      tenant_id: 't1',
      hotel_id: 'hotel-a',
      hotelId: 'hotel-a',
      bookingCode: 'PN-10002',
      qrToken: 'q2',
      qrUsed: true,
      source: 'walk_in',
      hotelName: 'A',
      hotelArea: 'GRA',
      roomId: 'r1',
      roomName: 'Suite',
      roomPhoto: '',
      userId: 'walkin',
      userName: 'WalkIn',
      userPhone: '',
      userEmail: '',
      checkInDate: '2026-12-30',
      checkOutDate: '2026-12-31',
      nights: 1,
      guests: 1,
      pricePerNight: 20000,
      roomRateTotal: 20000,
      serviceFee: 0,
      totalAmount: 20000,
      amountPaid: 20000,
      balanceDueAtHotel: 0,
      paymentMethod: 'cash_or_pos_front_desk',
      status: 'checked_in',
      createdAt: '2026-12-30T10:00:00Z',
    },
    {
      id: 'b3',
      tenant_id: 't2',
      hotel_id: 'hotel-b',
      hotelId: 'hotel-b',
      bookingCode: 'PN-10003',
      qrToken: 'q3',
      qrUsed: false,
      source: 'app',
      hotelName: 'B',
      hotelArea: 'GRA',
      roomId: 'r2',
      roomName: 'Room',
      roomPhoto: '',
      userId: 'u2',
      userName: 'Other',
      userPhone: '',
      userEmail: '',
      checkInDate: '2026-12-30',
      checkOutDate: '2026-12-31',
      nights: 1,
      guests: 1,
      pricePerNight: 50000,
      roomRateTotal: 50000,
      serviceFee: 2500,
      totalAmount: 52500,
      amountPaid: 52500,
      balanceDueAtHotel: 0,
      paymentMethod: 'paystack_card',
      status: 'confirmed_paid',
      createdAt: '2026-12-30T10:00:00Z',
    },
  ];

  const expenses: HotelExpense[] = [
    {
      id: 'e1',
      hotel_id: 'hotel-a',
      tenant_id: 't1',
      category: 'diesel',
      description: 'Generator fuel',
      amount: 15000,
      date: '2026-12-30',
      loggedBy: 'Owner',
    },
    {
      id: 'e2',
      hotel_id: 'hotel-b',
      tenant_id: 't2',
      category: 'laundry',
      description: 'Other hotel',
      amount: 99000,
      date: '2026-12-30',
      loggedBy: 'Owner B',
    },
  ];

  assert.equal(filterByHotelTenant(bookings, 'hotel-a').length, 2);
  const stats = calculateHotelAnalytics(bookings, expenses, 'hotel-a', 'daily', '2026-12-30');
  assert.equal(stats.appBookingsCount, 1);
  assert.equal(stats.walkInBookingsCount, 1);
  assert.equal(stats.appRevenue, 31500);
  assert.equal(stats.walkInRevenue, 20000);
  assert.equal(stats.grossEarnings, 51500);
  assert.equal(stats.totalExpenses, 15000);
  assert.equal(stats.netProfit, 36500);
});
