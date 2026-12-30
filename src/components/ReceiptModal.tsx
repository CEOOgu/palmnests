import React from 'react';
import { Booking } from '../types';
import { formatNaira } from '../utils/bookingRules';
import { QrCodeSvg } from './QrCodeSvg';
import { Printer, X, Building, ShieldCheck, Clock } from 'lucide-react';

interface ReceiptModalProps {
  booking: Booking;
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({ booking, onClose }) => {
  const isHold = booking.paymentMethod === 'hold_fee_pay_at_hotel';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-stone-50 rounded-3xl shadow-2xl border border-stone-200 overflow-hidden my-6">
        <div className="bg-[#173B27] text-stone-50 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xl font-extrabold tracking-tight font-serif text-[#E3BA73]">
                Palmnests
              </span>
              <span className="text-xs bg-white/10 px-2 py-0.5 rounded-full border border-white/15 text-stone-200">
                Official Receipt
              </span>
            </div>
            <button
              onClick={onClose}
              className="p-1 rounded-full text-stone-200 hover:text-white hover:bg-white/10 cursor-pointer"
              aria-label="Close receipt"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between">
            <div>
              <span className="text-xs text-stone-300 uppercase tracking-wider block">
                Booking Number
              </span>
              <p className="font-mono font-black text-2xl tracking-wider text-[#E3BA73]">
                {booking.bookingCode}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs text-stone-300 block">Status</span>
              <span
                className={`inline-block px-2.5 py-1 text-xs font-bold rounded-full ${
                  booking.qrUsed
                    ? 'bg-stone-600 text-white'
                    : isHold
                    ? 'bg-[#B8863B] text-white'
                    : 'bg-emerald-500 text-white'
                }`}
              >
                {booking.qrUsed
                  ? 'Checked In (QR Used)'
                  : isHold
                  ? '1-Hour Hold Active'
                  : 'Confirmed & Paid'}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-5">
          <div className="flex items-center justify-between gap-4 border-b border-stone-200 pb-4">
            <div>
              <h3 className="font-bold text-lg text-stone-900">{booking.hotelName}</h3>
              <p className="text-xs text-stone-600 flex items-center gap-1 mt-0.5">
                <Building className="w-3.5 h-3.5 text-[#173B27]" />
                <span>{booking.roomName}</span>
                <span>•</span>
                <span className="text-[#173B27] font-medium">{booking.hotelArea}</span>
              </p>
              <span className="inline-block mt-2 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#173B27]/10 text-[#173B27]">
                {booking.source === 'walk_in' ? 'In-Hotel Walk-In' : 'Palmnests App Booking'}
              </span>
            </div>
            <QrCodeSvg value={booking.qrToken} size={92} used={booking.qrUsed} />
          </div>

          <div className="grid grid-cols-2 gap-4 bg-white p-3.5 rounded-2xl border border-stone-200 text-xs text-stone-700">
            <div>
              <span className="text-[10px] text-stone-500 font-semibold uppercase block">Check-in</span>
              <p className="font-bold text-stone-900 mt-0.5">{booking.checkInDate}</p>
            </div>
            <div>
              <span className="text-[10px] text-stone-500 font-semibold uppercase block">Check-out</span>
              <p className="font-bold text-stone-900 mt-0.5">{booking.checkOutDate}</p>
            </div>
            <div>
              <span className="text-[10px] text-stone-500 font-semibold uppercase block">Guest Name</span>
              <p className="font-bold text-stone-900 mt-0.5">{booking.userName}</p>
            </div>
            <div>
              <span className="text-[10px] text-stone-500 font-semibold uppercase block">Stay</span>
              <p className="font-bold text-stone-900 mt-0.5">
                {booking.nights} night{booking.nights > 1 ? 's' : ''} • {booking.guests} guest
                {booking.guests > 1 ? 's' : ''}
              </p>
            </div>
          </div>

          <div className="space-y-2 text-xs border-b border-stone-200 pb-4">
            <div className="flex justify-between text-stone-600">
              <span>
                Room Rate ({formatNaira(booking.pricePerNight)} × {booking.nights} nights)
              </span>
              <span className="font-medium text-stone-900">{formatNaira(booking.roomRateTotal)}</span>
            </div>
            <div className="flex justify-between text-stone-600">
              <span>Service Charge</span>
              <span className="font-medium text-stone-900">{formatNaira(booking.serviceFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-sm text-stone-900 pt-2 border-t border-stone-200">
              <span>Total Reservation Value</span>
              <span>{formatNaira(booking.totalAmount)}</span>
            </div>
            <div className="flex justify-between font-semibold text-[#173B27]">
              <span>Amount Paid</span>
              <span className="font-bold">{formatNaira(booking.amountPaid)}</span>
            </div>
            {booking.balanceDueAtHotel > 0 && (
              <div className="flex justify-between font-bold text-amber-900 bg-amber-50 p-2 rounded-xl border border-amber-200">
                <span>Balance Due at Front Desk</span>
                <span>{formatNaira(booking.balanceDueAtHotel)}</span>
              </div>
            )}
          </div>

          {isHold && (
            <div className="bg-amber-50 border border-amber-300 rounded-xl p-3 text-xs text-amber-900 flex items-start gap-2">
              <Clock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span>
                Present Booking Number <b>{booking.bookingCode}</b> at front desk within 1 hour to settle balance.
              </span>
            </div>
          )}

          <div className="bg-emerald-50 rounded-xl p-3 border border-emerald-200 text-xs text-[#173B27] flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              One-Time Check-In QR: Once scanned and approved by reception, this QR code automatically expires.
            </span>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              onClick={() => window.print()}
              className="flex-1 py-2.5 rounded-xl border border-stone-300 bg-white hover:bg-stone-100 text-stone-800 font-semibold text-xs flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Print / Save PDF</span>
            </button>
            <button
              onClick={onClose}
              className="flex-1 py-2.5 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-bold text-xs cursor-pointer"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
