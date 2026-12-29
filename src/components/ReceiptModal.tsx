import React from 'react';
import { Booking } from '../types';
import { formatNaira } from '../utils/bookingRules';
import {
  CheckCircle2,
  Printer,
  Download,
  X,
  Building,
  Calendar,
  User,
  Phone,
  ShieldCheck,
  QrCode,
  Clock,
} from 'lucide-react';

interface ReceiptModalProps {
  booking: Booking;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ booking, onClose }) => {
  const handlePrint = () => {
    window.print();
  };

  const isHold = booking.paymentMethod === 'hold_fee_pay_at_hotel';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-stone-50 rounded-3xl shadow-2xl border border-stone-200 overflow-hidden my-6">
        {/* Header Ribbon */}
        <div className="bg-emerald-800 text-stone-50 p-6 relative overflow-hidden">
          <div className="flex items-center justify-between relative z-10">
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight font-serif text-amber-200">
                Palmnest
              </span>
              <span className="text-xs bg-emerald-900/80 px-2 py-0.5 rounded-full border border-emerald-600/40 text-emerald-200">
                Lafia Official Receipt
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-emerald-200 hover:text-white hover:bg-emerald-700/60 transition-colors"
              aria-label="Close receipt"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between relative z-10">
            <div>
              <span className="text-xs text-emerald-200 uppercase tracking-wider block">
                Booking Reference
              </span>
              <p className="font-mono font-black text-2xl tracking-wider text-amber-300">
                {booking.bookingCode}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-emerald-200 block">Status</span>
              <span
                className={`inline-block px-2.5 py-1 text-xs font-bold rounded-full ${
                  isHold
                    ? 'bg-amber-400 text-amber-950'
                    : 'bg-emerald-400 text-emerald-950'
                }`}
              >
                {isHold ? '1-Hour Hold Active' : 'Confirmed & Paid'}
              </span>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5">
          {/* Hotel & Room Banner */}
          <div className="flex items-start justify-between border-b border-stone-200 pb-4">
            <div>
              <h3 className="font-bold text-lg text-stone-900">{booking.hotelName}</h3>
              <p className="text-xs text-stone-600 flex items-center gap-1 mt-0.5">
                <Building className="w-3.5 h-3.5 text-emerald-700" />
                <span>{booking.roomName}</span>
                <span>•</span>
                <span className="text-emerald-800 font-medium">{booking.hotelArea}, Lafia</span>
              </p>
            </div>
            <div className="w-14 h-14 bg-stone-100 rounded-xl border border-stone-300 flex items-center justify-center p-1 text-emerald-900">
              <QrCode className="w-12 h-12" />
            </div>
          </div>

          {/* Stay Dates & Guest Info */}
          <div className="grid grid-cols-2 gap-4 bg-stone-100/80 p-3.5 rounded-2xl text-xs text-stone-700">
            <div>
              <span className="text-[11px] text-stone-500 font-semibold uppercase tracking-wider block">
                Check-in
              </span>
              <p className="font-bold text-stone-900 mt-0.5">{booking.checkInDate} (From 2:00 PM)</p>
            </div>
            <div>
              <span className="text-[11px] text-stone-500 font-semibold uppercase tracking-wider block">
                Check-out
              </span>
              <p className="font-bold text-stone-900 mt-0.5">{booking.checkOutDate} (By 12:00 PM)</p>
            </div>
            <div>
              <span className="text-[11px] text-stone-500 font-semibold uppercase tracking-wider block">
                Guest Name
              </span>
              <p className="font-bold text-stone-900 mt-0.5">{booking.userName}</p>
            </div>
            <div>
              <span className="text-[11px] text-stone-500 font-semibold uppercase tracking-wider block">
                Duration / Guests
              </span>
              <p className="font-bold text-stone-900 mt-0.5">
                {booking.nights} night{booking.nights > 1 ? 's' : ''} • {booking.guests} guest{booking.guests > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          {/* Pricing Ledger */}
          <div className="space-y-2 text-xs border-b border-stone-200 pb-4">
            <div className="flex justify-between text-stone-600">
              <span>
                Room Rate ({formatNaira(booking.pricePerNight)} × {booking.nights} nights)
              </span>
              <span className="font-medium text-stone-900">{formatNaira(booking.roomRateTotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>State Tourism & Service Charge (5%)</span>
              <span className="font-medium text-stone-900">{formatNaira(booking.serviceFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-stone-900 pt-2 border-t border-stone-200">
              <span>Total Reservation Value</span>
              <span>{formatNaira(booking.totalAmount)}</span>
            </div>
            <div className="flex justify-between font-semibold text-emerald-800">
              <span>Amount Paid Now via Paystack</span>
              <span className="font-bold">{formatNaira(booking.amountPaid)}</span>
            </div>
            {booking.balanceDueAtHotel > 0 && (
              <div className="flex justify-between font-bold text-amber-900 bg-amber-50 p-2 rounded-xl border border-amber-200">
                <span>Balance to Pay at Front Desk</span>
                <span>{formatNaira(booking.balanceDueAtHotel)}</span>
              </div>
            )}
          </div>

          {/* Hold Fee Warning Banner */}
          {isHold && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">1-Hour Arrival Window Active</p>
                <p className="text-[11px] text-amber-800 mt-0.5">
                  Present your booking code <b>{booking.bookingCode}</b> upon arrival at the hotel front desk to pay the remaining balance ({formatNaira(booking.balanceDueAtHotel)}) and complete check-in.
                </p>
              </div>
            </div>
          )}

          {/* Check-in instructions */}
          <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200 text-xs text-emerald-900 flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
            <span>
              Present this receipt or code <b>{booking.bookingCode}</b> at front desk. Valid government ID (NIN, Driver’s License, or Voter’s Card) required.
            </span>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={handlePrint}
              className="flex-1 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-stone-50 font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              <span>Done</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
