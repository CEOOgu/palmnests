import React, { useState, useEffect } from 'react';
import { Hotel, Room, User, Booking } from '../types';
import {
  calculatePriceBreakdown,
  canUserUseHoldFee,
  formatNaira,
} from '../utils/bookingRules';
import { PaystackModal } from './PaystackModal';
import { ReceiptModal } from './ReceiptModal';
import {
  Lock,
  Clock,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  CreditCard,
  Building,
  CheckCircle2,
  X,
  ArrowRight,
  Info,
  Smartphone,
  Mail,
  Zap,
} from 'lucide-react';

interface BookingFlowModalProps {
  hotel: Hotel;
  room: Room;
  currentUser: User;
  onClose: () => void;
  onBookingCompleted: (newBooking: Booking) => void;
  onSendNotification: (title: string, message: string, type: 'booking' | 'hold' | 'sms_alert', bookingCode: string) => void;
}

export const BookingFlowModal: React.FC<BookingFlowModalProps> = ({
  hotel,
  room,
  currentUser,
  onClose,
  onBookingCompleted,
  onSendNotification,
}) => {
  // Booking dates (default: tomorrow for 2 nights)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const checkInDefault = tomorrow.toISOString().split('T')[0];

  const dayAfterTomorrow = new Date(tomorrow);
  dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 2);
  const checkOutDefault = dayAfterTomorrow.toISOString().split('T')[0];

  const [checkInDate, setCheckInDate] = useState(checkInDefault);
  const [checkOutDate, setCheckOutDate] = useState(checkOutDefault);
  const [guestsCount, setGuestsCount] = useState(1);
  const [guestName, setGuestName] = useState(currentUser.name);
  const [guestPhone, setGuestPhone] = useState(currentUser.phone);
  const [guestEmail, setGuestEmail] = useState(currentUser.email);

  // 10-minute temporary room lock timer (600 seconds)
  const [lockSecondsRemaining, setLockSecondsRemaining] = useState(600);
  const [isLockExpired, setIsLockExpired] = useState(false);

  // Payment choice: full paystack vs pay-at-hotel hold fee
  const [paymentOption, setPaymentOption] = useState<'full' | 'hold'>('full');
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);

  // Modals & confirmation state
  const [showPaystackModal, setShowPaystackModal] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  // Calculate nights
  const checkInTime = new Date(checkInDate).getTime();
  const checkOutTime = new Date(checkOutDate).getTime();
  const diffDays = Math.max(1, Math.round((checkOutTime - checkInTime) / (1000 * 60 * 60 * 24)));
  const nights = isNaN(diffDays) ? 1 : diffDays;

  // Eligibility for hold fee
  const holdFeeEligibility = canUserUseHoldFee(currentUser.noShowCount);

  // Price calculations
  const breakdown = calculatePriceBreakdown(
    room.pricePerNight,
    nights,
    paymentOption === 'hold',
    2500
  );

  // 10-minute lock countdown effect
  useEffect(() => {
    const timer = setInterval(() => {
      setLockSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsLockExpired(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (totalSeconds: number) => {
    const m = Math.floor(totalSeconds / 60);
    const s = totalSeconds % 60;
    return `${m}:${s < 10 ? '0' : ''}${s}`;
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!acceptedPolicy) {
      alert('Please agree to the Palmnest Cancellation Policy to proceed.');
      return;
    }
    if (isLockExpired) {
      alert('Your 10-minute lock expired. Please refresh to check current room availability.');
      return;
    }
    setShowPaystackModal(true);
  };

  const handlePaymentSuccess = (paymentRef: string, method: string) => {
    setShowPaystackModal(false);

    // Generate authentic Palmnest Lafia booking code
    const randomCode = Math.floor(1000 + Math.random() * 9000);
    const bookingCode = `PLM-LAF-${randomCode}`;
    const now = new Date();

    const isHold = paymentOption === 'hold';
    const holdExpiresAt = isHold ? Date.now() + 60 * 60 * 1000 : undefined; // 1 hr

    const newBooking: Booking = {
      id: `book-${Date.now()}`,
      bookingCode,
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelArea: hotel.area,
      roomId: room.id,
      roomName: room.name,
      roomPhoto: room.photos[0] || hotel.featuredImage,
      userId: currentUser.id,
      userName: guestName,
      userPhone: guestPhone,
      userEmail: guestEmail,
      checkInDate,
      checkOutDate,
      nights,
      guests: guestsCount,
      pricePerNight: room.pricePerNight,
      roomRateTotal: breakdown.roomRateTotal,
      serviceFee: breakdown.serviceFee,
      totalAmount: breakdown.totalAmount,
      amountPaid: breakdown.amountToPayNow,
      balanceDueAtHotel: breakdown.balanceDueAtHotel,
      paymentMethod: isHold ? 'hold_fee_pay_at_hotel' : 'paystack_card',
      status: isHold ? 'hold_active' : 'confirmed_paid',
      holdExpiresAt,
      createdAt: now.toISOString(),
    };

    setCompletedBooking(newBooking);
    onBookingCompleted(newBooking);

    // Notify guest via SMS & email simulation
    const smsMessage = isHold
      ? `PALMNEST: Hold secured for ${room.name} at ${hotel.name}. Code: ${bookingCode}. Present code at front desk within 1 hour to check in.`
      : `PALMNEST: Confirmed booking at ${hotel.name}! Code: ${bookingCode}. Check-in: ${checkInDate}. Present this code at reception.`;

    onSendNotification(
      isHold ? 'Pay-at-Hotel Hold Active' : 'Booking Confirmed!',
      smsMessage,
      'sms_alert',
      bookingCode
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/75 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-stone-50 rounded-3xl shadow-2xl border border-stone-200 overflow-hidden my-4 max-h-[94vh] flex flex-col">
        {/* Header with 10-Minute Lock Banner */}
        <div className="bg-emerald-800 text-stone-50 p-4 shrink-0 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-900/60 border border-emerald-500/30 flex items-center justify-center text-amber-300">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-100">Reserve Room & Pay</h3>
              <p className="text-[11px] text-emerald-200">{hotel.name} • {room.name}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-emerald-700/60 transition-colors"
            aria-label="Close booking modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 10-Minute Lock Timer Countdown Strip */}
        <div
          className={`px-4 py-2 flex items-center justify-between text-xs font-semibold shrink-0 ${
            isLockExpired
              ? 'bg-rose-100 text-rose-800 border-b border-rose-300'
              : 'bg-amber-50 text-amber-900 border-b border-amber-200'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <Clock className={`w-4 h-4 ${isLockExpired ? 'text-rose-600' : 'text-amber-600 animate-pulse'}`} />
            <span>
              {isLockExpired
                ? 'Temporary Room Lock Expired!'
                : 'Temporary Room Lock Active (Anti-Double Booking)'}
            </span>
          </div>
          <span className="font-mono font-extrabold px-2 py-0.5 rounded bg-white border border-stone-300">
            {formatTimer(lockSecondsRemaining)}
          </span>
        </div>

        {/* Content Body */}
        {completedBooking ? (
          /* Instant Confirmation Screen */
          <div className="p-6 overflow-y-auto space-y-5 text-center my-auto">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto animate-bounce shadow-md">
              <CheckCircle2 className="w-10 h-10" />
            </div>
            <div>
              <span className="text-xs uppercase tracking-wider font-bold text-emerald-700">
                Reservation Successful
              </span>
              <h3 className="text-2xl font-black text-stone-900 font-serif mt-1">
                You're Heading to Lafia!
              </h3>
              <p className="text-xs text-stone-600 max-w-sm mx-auto mt-1">
                Your reservation at <b>{hotel.name}</b> is secured. We sent an instant SMS and email confirmation.
              </p>
            </div>

            {/* Booking Code Card */}
            <div className="bg-stone-100 rounded-2xl p-4 border border-stone-300 max-w-xs mx-auto text-center">
              <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block">
                Official Booking Code
              </span>
              <p className="font-mono font-black text-2xl text-emerald-900 tracking-wider mt-1">
                {completedBooking.bookingCode}
              </p>
              <p className="text-[10px] text-stone-500 mt-1">
                Present this code on arrival at reception
              </p>
            </div>

            {/* Simulated SMS Alert Preview */}
            <div className="bg-emerald-50 rounded-2xl p-3.5 border border-emerald-200 text-left text-xs max-w-sm mx-auto space-y-1">
              <div className="flex items-center gap-1.5 text-emerald-800 font-bold">
                <Smartphone className="w-4 h-4" />
                <span>SMS Sent to {completedBooking.userPhone}</span>
              </div>
              <p className="text-stone-700 text-[11px] bg-white p-2.5 rounded-xl border border-emerald-100 italic">
                "PALMNEST: Your reservation for {completedBooking.roomName} at {completedBooking.hotelName} is locked. Code: {completedBooking.bookingCode}. Check-in: {completedBooking.checkInDate}."
              </p>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowReceipt(true)}
                className="flex-1 py-3 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-stone-50 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
              >
                <span>View Full Receipt & QR</span>
              </button>
              <button
                onClick={onClose}
                className="py-3 px-5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-xs transition-colors cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <form onSubmit={handleProceedToPayment} className="p-5 overflow-y-auto space-y-4 flex-1">
            {/* Stay Dates & Guests */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Check-in Date
                </label>
                <input
                  type="date"
                  value={checkInDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-emerald-600"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Check-out Date
                </label>
                <input
                  type="date"
                  value={checkOutDate}
                  min={checkInDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-emerald-600"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Guests Count
                </label>
                <select
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-emerald-600"
                >
                  {Array.from({ length: room.maxGuests }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} Guest{i > 0 ? 's' : ''} (Max {room.maxGuests})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">
                  Guest Phone (SMS Alert)
                </label>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  placeholder="+234 800 000 0000"
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-emerald-600"
                  required
                />
              </div>
            </div>

            {/* PAYMENT STRATEGY SELECTOR */}
            <div>
              <label className="block text-xs font-bold text-stone-900 mb-2">
                Choose Payment Option
              </label>
              <div className="space-y-2.5">
                {/* Option A: Full Payment via Paystack */}
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    paymentOption === 'full'
                      ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20'
                      : 'border-stone-200 hover:border-stone-300 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentOpt"
                    checked={paymentOption === 'full'}
                    onChange={() => setPaymentOption('full')}
                    className="mt-1 text-emerald-700 focus:ring-emerald-600"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-stone-900">
                        Pay in Full Upfront (Recommended)
                      </span>
                      <span className="font-extrabold text-xs text-emerald-900">
                        {formatNaira(breakdown.totalAmount)}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Guaranteed check-in at any hour. Free cancellation up to 24 hours prior.
                    </p>
                  </div>
                </label>

                {/* Option B: Pay-at-Hotel with 1-Hour Hold Fee */}
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all ${
                    !holdFeeEligibility.allowed
                      ? 'border-stone-200 bg-stone-100 opacity-60 cursor-not-allowed'
                      : paymentOption === 'hold'
                      ? 'border-emerald-600 bg-emerald-50/60 ring-2 ring-emerald-600/20 cursor-pointer'
                      : 'border-stone-200 hover:border-stone-300 bg-white cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentOpt"
                    disabled={!holdFeeEligibility.allowed}
                    checked={paymentOption === 'hold'}
                    onChange={() => setPaymentOption('hold')}
                    className="mt-1 text-emerald-700 focus:ring-emerald-600"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-stone-900 flex items-center gap-1">
                        <span>Pay at Hotel (Secure-Hold Fee)</span>
                        <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.2 rounded font-semibold border border-amber-300">
                          1-Hr Hold
                        </span>
                      </span>
                      <span className="font-extrabold text-xs text-amber-900">₦2,500 Now</span>
                    </div>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Pay non-refundable ₦2,500 hold fee now. Room is held for 1 hour on arrival.
                      Remaining {formatNaira(breakdown.balanceDueAtHotel)} paid at reception.
                    </p>

                    {!holdFeeEligibility.allowed && (
                      <div className="mt-2 text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2 font-medium flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{holdFeeEligibility.reason}</span>
                      </div>
                    )}
                  </div>
                </label>
              </div>
            </div>

            {/* Price Breakdown Ledger */}
            <div className="bg-stone-100 rounded-2xl p-3.5 text-xs space-y-1.5 border border-stone-200">
              <div className="flex justify-between text-stone-600">
                <span>
                  {formatNaira(room.pricePerNight)} × {nights} night{nights > 1 ? 's' : ''}
                </span>
                <span className="font-semibold text-stone-800">
                  {formatNaira(breakdown.roomRateTotal)}
                </span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Tourism & Service Levy (5%)</span>
                <span className="font-semibold text-stone-800">{formatNaira(breakdown.serviceFee)}</span>
              </div>
              <div className="flex justify-between text-stone-900 font-bold border-t border-stone-300 pt-1.5">
                <span>Total Stay Cost</span>
                <span>{formatNaira(breakdown.totalAmount)}</span>
              </div>
              <div className="flex justify-between text-emerald-900 font-black text-sm border-t border-dashed border-stone-300 pt-1.5">
                <span>Payable Now via Paystack</span>
                <span>{formatNaira(breakdown.amountToPayNow)}</span>
              </div>
              {breakdown.balanceDueAtHotel > 0 && (
                <div className="flex justify-between text-amber-900 font-bold text-xs bg-amber-50 p-1.5 rounded-lg border border-amber-200">
                  <span>Due on Arrival at Hotel</span>
                  <span>{formatNaira(breakdown.balanceDueAtHotel)}</span>
                </div>
              )}
            </div>

            {/* Cancellation Policy Checkbox (Requirement 7) */}
            <div className="bg-stone-50 border border-stone-300 rounded-2xl p-3.5 space-y-2">
              <div className="text-[11px] text-stone-600 space-y-1 leading-relaxed">
                <p className="font-bold text-stone-900 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                  <span>Palmnest Lafia Cancellation & Refund Policy</span>
                </p>
                <p>
                  • <b>Free cancellation:</b> 100% full refund up to 24 hours prior to check-in.
                </p>
                <p>
                  • <b>Inside 24 hours:</b> 70% partial refund of room rate.
                </p>
                <p>
                  • <b>Pay-at-hotel holds:</b> The ₦2,500 hold fee is non-refundable. Holds expire
                  after 60 minutes if guest has not checked in.
                </p>
              </div>

              <label className="flex items-start gap-2 pt-2 border-t border-stone-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={acceptedPolicy}
                  onChange={(e) => setAcceptedPolicy(e.target.checked)}
                  className="mt-0.5 rounded text-emerald-700 focus:ring-emerald-600"
                  required
                />
                <span className="text-xs font-semibold text-stone-900">
                  I understand and agree to the cancellation, refund, and check-in terms.
                </span>
              </label>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isLockExpired || !acceptedPolicy}
              className={`w-full py-3.5 rounded-2xl font-bold text-sm text-stone-50 shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isLockExpired || !acceptedPolicy
                  ? 'bg-stone-400 cursor-not-allowed opacity-75'
                  : 'bg-emerald-800 hover:bg-emerald-700 active:scale-98'
              }`}
            >
              <span>Continue to Paystack ({formatNaira(breakdown.amountToPayNow)})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {/* Nested Paystack Modal */}
        {showPaystackModal && (
          <PaystackModal
            amount={breakdown.amountToPayNow}
            customerEmail={guestEmail}
            bookingCode={`PLM-${Math.floor(1000 + Math.random() * 9000)}`}
            hotelName={hotel.name}
            roomName={room.name}
            isHoldFee={paymentOption === 'hold'}
            onSuccess={handlePaymentSuccess}
            onClose={() => setShowPaystackModal(false)}
          />
        )}

        {/* Full Receipt Modal */}
        {showReceipt && completedBooking && (
          <ReceiptModal
            booking={completedBooking}
            onClose={() => {
              setShowReceipt(false);
              onClose();
            }}
          />
        )}
      </div>
    </div>
  );
};
