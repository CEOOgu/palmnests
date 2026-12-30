import React, { useState, useEffect } from 'react';
import { Hotel, Room, User, Booking } from '../types';
import {
  calculatePriceBreakdown,
  canUserUseHoldFee,
  formatNaira,
  generateBookingNumber,
} from '../utils/bookingRules';
import { PaystackModal } from './PaystackModal';
import { ReceiptModal } from './ReceiptModal';
import { QrCodeSvg } from './QrCodeSvg';
import {
  Lock,
  Clock,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  X,
  ArrowRight,
  Smartphone,
  Camera,
  UserCheck,
  Upload,
} from 'lucide-react';

interface BookingFlowModalProps {
  hotel: Hotel;
  room: Room;
  currentUser: User;
  onClose: () => void;
  onBookingCompleted: (newBooking: Booking) => void;
  onSendNotification: (
    title: string,
    message: string,
    type: 'booking' | 'hold' | 'sms_alert',
    bookingCode: string
  ) => void;
}

const DEMO_SELFIE_AVATAR =
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=240&q=80';

export const BookingFlowModal: React.FC<BookingFlowModalProps> = ({
  hotel,
  room,
  currentUser,
  onClose,
  onBookingCompleted,
  onSendNotification,
}) => {
  const today = new Date();
  const checkInDefault = today.toISOString().split('T')[0];
  const nextTwo = new Date(today);
  nextTwo.setDate(nextTwo.getDate() + 2);
  const checkOutDefault = nextTwo.toISOString().split('T')[0];

  const [checkInDate, setCheckInDate] = useState(checkInDefault);
  const [checkOutDate, setCheckOutDate] = useState(checkOutDefault);
  const [guestsCount, setGuestsCount] = useState(1);
  const [guestName, setGuestName] = useState(currentUser.name);
  const [guestPhone, setGuestPhone] = useState(currentUser.phone);
  const [guestEmail, setGuestEmail] = useState(currentUser.email);

  // Optional Face Verification toggle
  const [enableFaceVerification, setEnableFaceVerification] = useState(false);
  const [selfiePreview, setSelfiePreview] = useState<string | null>(null);

  // 10-minute lock timer
  const [lockSecondsRemaining, setLockSecondsRemaining] = useState(600);
  const [isLockExpired, setIsLockExpired] = useState(false);

  const [paymentOption, setPaymentOption] = useState<'full' | 'hold'>('full');
  const [acceptedPolicy, setAcceptedPolicy] = useState(false);
  const [formError, setFormError] = useState('');

  const [showPaystackModal, setShowPaystackModal] = useState(false);
  const [completedBooking, setCompletedBooking] = useState<Booking | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  const checkInTime = new Date(checkInDate).getTime();
  const checkOutTime = new Date(checkOutDate).getTime();
  const diffDays = Math.max(1, Math.round((checkOutTime - checkInTime) / (1000 * 60 * 60 * 24)));
  const nights = isNaN(diffDays) ? 1 : diffDays;

  const holdFeeEligibility = canUserUseHoldFee(currentUser.noShowCount);
  const breakdown = calculatePriceBreakdown(
    room.pricePerNight,
    nights,
    paymentOption === 'hold',
    2500
  );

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

  const handleSelfieFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setSelfiePreview(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleProceedToPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!acceptedPolicy) {
      setFormError('Please agree to the Palmnests Cancellation Policy to proceed.');
      return;
    }
    if (isLockExpired) {
      setFormError('Your 10-minute lock expired. Please close and restart checkout.');
      return;
    }
    setShowPaystackModal(true);
  };

  const handlePaymentSuccess = () => {
    setShowPaystackModal(false);
    const bookingCode = generateBookingNumber();
    const isHold = paymentOption === 'hold';
    const holdExpiresAt = isHold ? Date.now() + 60 * 60 * 1000 : undefined;

    const newBooking: Booking = {
      id: `book-${Date.now()}`,
      tenant_id: hotel.tenant_id,
      hotel_id: hotel.hotel_id,
      bookingCode,
      qrToken: `PALMNESTS-QR-${bookingCode}`,
      qrUsed: false,
      source: 'app',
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
      selfiePreviewUrl: enableFaceVerification ? selfiePreview || DEMO_SELFIE_AVATAR : undefined,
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
      createdAt: new Date().toISOString(),
    };

    setCompletedBooking(newBooking);
    onBookingCompleted(newBooking);

    const smsMessage = isHold
      ? `PALMNESTS: Hold secured for ${room.name} at ${hotel.name}. Booking Number: ${bookingCode}. Present one-time QR at front desk within 1 hour.`
      : `PALMNESTS: Confirmed booking at ${hotel.name}! Booking Number: ${bookingCode}. Check-in: ${checkInDate}. Present one-time QR at reception.`;

    onSendNotification(
      isHold ? 'Pay-at-Hotel Hold Active' : 'Booking Confirmed!',
      smsMessage,
      'sms_alert',
      bookingCode
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-stone-950/75 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-[#F9F7F1] rounded-3xl shadow-2xl border border-stone-200 overflow-hidden my-4 max-h-[94vh] flex flex-col">
        {/* Header */}
        <div className="bg-[#173B27] text-stone-50 p-4 shrink-0 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center text-[#E3BA73]">
              <Lock className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-stone-100">Reserve Suite & Checkout</h3>
              <p className="text-[11px] text-stone-200">
                {hotel.name} • {room.name} ({room.sizeSqm} sqm)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-stone-200 hover:text-white hover:bg-white/10 cursor-pointer"
            aria-label="Close booking modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 10-Min Lock Timer Strip */}
        <div
          className={`px-4 py-2 flex items-center justify-between text-xs font-semibold shrink-0 ${
            isLockExpired
              ? 'bg-rose-100 text-rose-800 border-b border-rose-300'
              : 'bg-amber-50 text-amber-900 border-b border-amber-200'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <Clock
              className={`w-4 h-4 ${isLockExpired ? 'text-rose-600' : 'text-[#B8863B] animate-pulse'}`}
            />
            <span>
              {isLockExpired
                ? 'Temporary Room Lock Expired!'
                : 'Live 10-Minute Room Lock Active (Shared Calendar)'}
            </span>
          </div>
          <span className="font-mono font-extrabold px-2 py-0.5 rounded bg-white border border-stone-300">
            {formatTimer(lockSecondsRemaining)}
          </span>
        </div>

        {completedBooking ? (
          /* Instant Confirmation Screen with Unique Booking Number + One-Time QR Code */
          <div className="p-6 overflow-y-auto space-y-4 text-center my-auto bg-white">
            <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#173B27] flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[11px] uppercase tracking-wider font-extrabold text-[#B8863B]">
                Instant Confirmation
              </span>
              <h3 className="text-2xl font-black text-stone-900 font-serif mt-0.5">
                Your Stay Is Confirmed!
              </h3>
              <p className="text-xs text-stone-600 max-w-sm mx-auto mt-1">
                Show this unique Booking Number or scan your One-Time QR Code at <b>{hotel.name}</b> front desk.
              </p>
            </div>

            {/* Unique Booking Number & One-Time QR Card */}
            <div className="bg-[#F9F7F1] rounded-2xl p-4 border border-[#B8863B]/40 max-w-xs mx-auto space-y-3">
              <div>
                <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block">
                  Unique Booking Number
                </span>
                <p className="font-mono font-black text-2xl text-[#173B27] tracking-widest mt-0.5">
                  {completedBooking.bookingCode}
                </p>
              </div>
              <div className="flex justify-center">
                <QrCodeSvg value={completedBooking.qrToken} size={136} used={completedBooking.qrUsed} />
              </div>
              <span className="inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#173B27]/10 text-[#173B27]">
                One-Time Check-In QR • Invalidated Upon Arrival
              </span>
              {completedBooking.selfiePreviewUrl && (
                <div className="flex items-center justify-center gap-2 pt-2 border-t border-stone-200 text-[11px] text-emerald-800 font-bold">
                  <img
                    src={completedBooking.selfiePreviewUrl}
                    alt="Verification selfie"
                    className="w-7 h-7 rounded-full object-cover border border-[#173B27]"
                  />
                  <span>Express Face Verification Attached</span>
                </div>
              )}
            </div>

            <div className="bg-emerald-50 rounded-2xl p-3 border border-emerald-200 text-left text-xs max-w-sm mx-auto">
              <div className="flex items-center gap-1.5 text-[#173B27] font-bold mb-1">
                <Smartphone className="w-3.5 h-3.5" />
                <span>SMS & Email Dispatched to {completedBooking.userPhone}</span>
              </div>
              <p className="text-stone-700 text-[11px] italic">
                "PALMNESTS: Confirmed for {completedBooking.roomName}. Code: {completedBooking.bookingCode}. Present One-Time QR at reception."
              </p>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <button
                onClick={() => setShowReceipt(true)}
                className="flex-1 py-3 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-bold text-xs shadow-md cursor-pointer"
              >
                View Full Receipt & QR
              </button>
              <button
                onClick={onClose}
                className="py-3 px-5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <form onSubmit={handleProceedToPayment} className="p-5 overflow-y-auto space-y-4 flex-1">
            {formError && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs font-bold text-rose-800">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Check-in Date</label>
                <input
                  type="date"
                  value={checkInDate}
                  min={checkInDefault}
                  onChange={(e) => setCheckInDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-[#173B27]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Check-out Date</label>
                <input
                  type="date"
                  value={checkOutDate}
                  min={checkInDate}
                  onChange={(e) => setCheckOutDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-[#173B27]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Guest Name</label>
                <input
                  type="text"
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-[#173B27]"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Guest Phone</label>
                <input
                  type="tel"
                  value={guestPhone}
                  onChange={(e) => setGuestPhone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-[#173B27]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Guests Count</label>
                <select
                  value={guestsCount}
                  onChange={(e) => setGuestsCount(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-[#173B27]"
                >
                  {Array.from({ length: room.maxGuests }).map((_, i) => (
                    <option key={i + 1} value={i + 1}>
                      {i + 1} Guest{i > 0 ? 's' : ''} (Max {room.maxGuests})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-700 mb-1">Email (Receipt)</label>
                <input
                  type="email"
                  value={guestEmail}
                  onChange={(e) => setGuestEmail(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-white outline-none focus:border-[#173B27]"
                  required
                />
              </div>
            </div>

            {/* OPTIONAL FACE VERIFICATION TOGGLE */}
            <div className="bg-white rounded-2xl p-3.5 border border-stone-200 space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#173B27]/10 text-[#173B27] flex items-center justify-center shrink-0">
                    <Camera className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-bold text-stone-900">
                      Optional Express Face Verification
                    </p>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Add a quick selfie to speed up front-desk verification on arrival.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={enableFaceVerification}
                  aria-label="Toggle optional face verification"
                  onClick={() => {
                    const next = !enableFaceVerification;
                    setEnableFaceVerification(next);
                    if (next && !selfiePreview) setSelfiePreview(DEMO_SELFIE_AVATAR);
                  }}
                  className={`relative w-11 h-6 rounded-full transition-colors shrink-0 cursor-pointer ${
                    enableFaceVerification ? 'bg-[#173B27]' : 'bg-stone-300'
                  }`}
                >
                  <span
                    className={`block w-5 h-5 rounded-full bg-white shadow transform transition-transform ${
                      enableFaceVerification ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {enableFaceVerification && (
                <div className="pt-2.5 border-t border-stone-100 flex items-center gap-3">
                  <img
                    src={selfiePreview || DEMO_SELFIE_AVATAR}
                    alt="Guest verification selfie preview"
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-[#B8863B] shadow-xs"
                  />
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center gap-1 text-[11px] font-bold text-[#173B27]">
                      <UserCheck className="w-3.5 h-3.5 text-[#B8863B]" />
                      <span>Selfie Ready for Front Desk Match</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#F9F7F1] border border-stone-300 text-[11px] font-bold text-stone-800 hover:bg-stone-100 cursor-pointer">
                        <Upload className="w-3 h-3" />
                        <span>Upload / Camera</span>
                        <input
                          type="file"
                          accept="image/*"
                          capture="user"
                          onChange={handleSelfieFileChange}
                          className="hidden"
                        />
                      </label>
                      <button
                        type="button"
                        onClick={() => setSelfiePreview(DEMO_SELFIE_AVATAR)}
                        className="px-2.5 py-1 rounded-lg bg-[#173B27]/10 text-[#173B27] text-[11px] font-bold cursor-pointer"
                      >
                        Use Demo Capture
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* PAYMENT STRATEGY SELECTOR */}
            <div>
              <label className="block text-xs font-bold text-stone-900 mb-2">Choose Payment Option</label>
              <div className="space-y-2">
                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    paymentOption === 'full'
                      ? 'border-[#173B27] bg-white ring-2 ring-[#173B27]/15'
                      : 'border-stone-200 bg-white'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentOpt"
                    checked={paymentOption === 'full'}
                    onChange={() => setPaymentOption('full')}
                    className="mt-1 accent-[#173B27]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-stone-900">
                        Pay in Full Upfront (Recommended)
                      </span>
                      <span className="font-extrabold text-xs text-[#173B27]">
                        {formatNaira(breakdown.totalAmount)}
                      </span>
                    </div>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Guaranteed check-in + instant One-Time QR Code. Free cancellation up to 24h prior.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex items-start gap-3 p-3.5 rounded-2xl border transition-all ${
                    !holdFeeEligibility.allowed
                      ? 'border-stone-200 bg-stone-100 opacity-60 cursor-not-allowed'
                      : paymentOption === 'hold'
                      ? 'border-[#B8863B] bg-white ring-2 ring-[#B8863B]/20 cursor-pointer'
                      : 'border-stone-200 bg-white cursor-pointer'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentOpt"
                    disabled={!holdFeeEligibility.allowed}
                    checked={paymentOption === 'hold'}
                    onChange={() => setPaymentOption('hold')}
                    className="mt-1 accent-[#173B27]"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-stone-900 flex items-center gap-1">
                        <span>Pay at Hotel (Secure-Hold Fee)</span>
                        <span className="bg-[#B8863B]/15 text-[#8A6124] text-[10px] px-1.5 rounded font-bold">
                          1-Hr Hold
                        </span>
                      </span>
                      <span className="font-extrabold text-xs text-[#8A6124]">₦2,500 Now</span>
                    </div>
                    <p className="text-[11px] text-stone-600 mt-0.5">
                      Remaining {formatNaira(breakdown.balanceDueAtHotel)} paid at front desk on arrival.
                    </p>
                    {!holdFeeEligibility.allowed && (
                      <div className="mt-1.5 text-[11px] text-rose-700 bg-rose-50 border border-rose-200 rounded-lg p-2 font-medium flex items-center gap-1.5">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                        <span>{holdFeeEligibility.reason}</span>
                      </div>
                    )}
                  </div>
                </label>
              </div>
            </div>

            {/* Price Breakdown */}
            <div className="bg-white rounded-2xl p-3.5 text-xs space-y-1.5 border border-stone-200">
              <div className="flex justify-between text-stone-600">
                <span>
                  {formatNaira(room.pricePerNight)} × {nights} night{nights > 1 ? 's' : ''}
                </span>
                <span className="font-semibold text-stone-800">{formatNaira(breakdown.roomRateTotal)}</span>
              </div>
              <div className="flex justify-between text-stone-600">
                <span>Tourism & Service Levy (5%)</span>
                <span className="font-semibold text-stone-800">{formatNaira(breakdown.serviceFee)}</span>
              </div>
              <div className="flex justify-between text-[#173B27] font-black text-sm border-t border-stone-200 pt-1.5">
                <span>Payable Now via Paystack</span>
                <span>{formatNaira(breakdown.amountToPayNow)}</span>
              </div>
            </div>

            {/* Policy Checkbox */}
            <label className="flex items-start gap-2.5 p-3 rounded-2xl bg-white border border-stone-200 cursor-pointer">
              <input
                type="checkbox"
                checked={acceptedPolicy}
                onChange={(e) => setAcceptedPolicy(e.target.checked)}
                className="mt-0.5 accent-[#173B27]"
                required
              />
              <span className="text-[11px] text-stone-700 leading-relaxed">
                <b className="text-stone-900">Palmnests Policy:</b> Free cancellation up to 24h before check-in (70% refund inside 24h). Non-refundable ₦2,500 hold fee. I agree to these terms.
              </span>
            </label>

            <button
              type="submit"
              disabled={isLockExpired || !acceptedPolicy}
              className={`w-full py-3.5 rounded-2xl font-bold text-sm text-white shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer ${
                isLockExpired || !acceptedPolicy
                  ? 'bg-stone-400 cursor-not-allowed opacity-75'
                  : 'bg-[#173B27] hover:bg-[#1f4e34]'
              }`}
            >
              <span>Continue to Paystack ({formatNaira(breakdown.amountToPayNow)})</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        )}

        {showPaystackModal && (
          <PaystackModal
            amount={breakdown.amountToPayNow}
            customerEmail={guestEmail}
            bookingCode={generateBookingNumber()}
            hotelName={hotel.name}
            roomName={room.name}
            isHoldFee={paymentOption === 'hold'}
            onSuccess={() => handlePaymentSuccess()}
            onClose={() => setShowPaystackModal(false)}
          />
        )}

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
