import React, { useState } from 'react';
import { User, Booking, UserRole } from '../types';
import { formatNaira, evaluateCancellationRefund } from '../utils/bookingRules';
import { ReceiptModal } from './ReceiptModal';
import {
  User as UserIcon,
  Phone,
  Mail,
  Calendar,
  AlertTriangle,
  RotateCcw,
  Receipt,
  LogOut,
  X,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Building,
  KeyRound,
  ArrowRight,
  Smartphone,
} from 'lucide-react';

interface UserProfileModalProps {
  currentUser: User;
  allUsers: User[];
  bookings: Booking[];
  onSwitchUser: (user: User) => void;
  onCancelBooking: (bookingId: string) => void;
  onClose: () => void;
}

export const UserProfileModal: React.FC<UserProfileModalProps> = ({
  currentUser,
  allUsers,
  bookings,
  onSwitchUser,
  onCancelBooking,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'history' | 'switch_role'>('history');
  const [selectedReceiptBooking, setSelectedReceiptBooking] = useState<Booking | null>(null);

  // Filter bookings for this user
  const userBookings = bookings.filter((b) => b.userId === currentUser.id);

  const handleCancelClick = (booking: Booking) => {
    const refundEvaluation = evaluateCancellationRefund(booking);
    const confirmMsg = refundEvaluation.eligible
      ? `Cancel reservation ${booking.bookingCode}?\n\nPolicy: ${refundEvaluation.policyNote}\nRefund Amount: ${formatNaira(refundEvaluation.refundAmount)}`
      : `Cancel reservation ${booking.bookingCode}?\n\nPolicy: ${refundEvaluation.policyNote}`;

    if (window.confirm(confirmMsg)) {
      onCancelBooking(booking.id);
      alert(`Booking ${booking.bookingCode} cancelled. ${refundEvaluation.policyNote}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-sm animate-in fade-in overflow-y-auto">
      <div className="relative w-full max-w-lg bg-stone-50 rounded-3xl shadow-2xl border border-stone-200 overflow-hidden my-6 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="bg-emerald-800 text-stone-50 p-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-amber-400 text-stone-900 font-bold flex items-center justify-center text-lg shadow">
              {currentUser.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="font-bold text-base">{currentUser.name}</h3>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-900 font-extrabold uppercase tracking-wider text-emerald-200 border border-emerald-600/40">
                  {currentUser.role}
                </span>
              </div>
              <p className="text-xs text-emerald-200">{currentUser.email}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-emerald-200 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-3 gap-1 p-2 bg-stone-100 border-b border-stone-200 text-xs font-bold shrink-0">
          <button
            onClick={() => setActiveTab('history')}
            className={`py-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'history'
                ? 'bg-emerald-800 text-stone-50 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            My Bookings ({userBookings.length})
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`py-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'profile'
                ? 'bg-emerald-800 text-stone-50 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Profile & Trust
          </button>
          <button
            onClick={() => setActiveTab('switch_role')}
            className={`py-2 rounded-xl transition-all cursor-pointer ${
              activeTab === 'switch_role'
                ? 'bg-amber-500 text-stone-950 shadow-sm'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Switch Role / Persona
          </button>
        </div>

        {/* Tab 1: BOOKING HISTORY */}
        {activeTab === 'history' && (
          <div className="p-5 overflow-y-auto space-y-4 flex-1">
            {userBookings.length === 0 ? (
              <div className="text-center py-12 text-xs text-stone-500">
                <Building className="w-10 h-10 mx-auto text-stone-300 mb-2" />
                <p className="font-bold text-stone-700">No Reservations Yet</p>
                <p className="mt-0.5">Explore hotels in Lafia to book your first room.</p>
              </div>
            ) : (
              userBookings.map((b) => {
                const isHold = b.paymentMethod === 'hold_fee_pay_at_hotel';
                return (
                  <div
                    key={b.id}
                    className="p-4 rounded-2xl bg-white border border-stone-200 shadow-sm space-y-3 text-xs"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono font-bold text-stone-900 bg-stone-100 px-2 py-0.5 rounded border border-stone-300">
                            {b.bookingCode}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                              b.status === 'confirmed_paid'
                                ? 'bg-emerald-100 text-emerald-800'
                                : b.status === 'hold_active'
                                ? 'bg-amber-100 text-amber-800'
                                : b.status === 'completed'
                                ? 'bg-sky-100 text-sky-800'
                                : b.status === 'cancelled'
                                ? 'bg-rose-100 text-rose-800'
                                : 'bg-stone-200 text-stone-700'
                            }`}
                          >
                            {b.status.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <h4 className="font-bold text-sm text-stone-900">{b.hotelName}</h4>
                        <p className="text-stone-600">
                          {b.roomName} • {b.nights} night{b.nights > 1 ? 's' : ''}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="font-mono font-bold text-sm text-emerald-900">
                          {formatNaira(b.totalAmount)}
                        </span>
                        <span className="text-[10px] text-stone-400 block">Total Stay</span>
                      </div>
                    </div>

                    <div className="bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-[11px] text-stone-600 flex items-center justify-between">
                      <span>Check-in: <b>{b.checkInDate}</b></span>
                      <span>Check-out: <b>{b.checkOutDate}</b></span>
                    </div>

                    {/* Pay at hotel 1-hour warning */}
                    {isHold && b.status === 'hold_active' && (
                      <div className="bg-amber-50 border border-amber-300 p-2.5 rounded-xl text-amber-900 flex items-start gap-2">
                        <Clock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">1-Hour Secure Hold Active</p>
                          <p className="text-[10px]">
                            Present code <b>{b.bookingCode}</b> at front desk. Remaining balance: {formatNaira(b.balanceDueAtHotel)}.
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-1 border-t border-stone-100">
                      <button
                        onClick={() => setSelectedReceiptBooking(b)}
                        className="flex-1 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Receipt className="w-3.5 h-3.5" />
                        <span>View Receipt</span>
                      </button>

                      {b.status === 'confirmed_paid' && (
                        <button
                          onClick={() => handleCancelClick(b)}
                          className="py-2 px-3 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-700 font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Cancel & Refund</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* Tab 2: PROFILE & NO-SHOW STATUS (Requirement 1 & 6) */}
        {activeTab === 'profile' && (
          <div className="p-5 overflow-y-auto space-y-4 flex-1 text-xs">
            <div className="bg-white p-4 rounded-2xl border border-stone-200 space-y-3">
              <h4 className="font-bold text-sm text-stone-900">Personal Details</h4>
              <div className="space-y-2">
                <div>
                  <span className="text-stone-500 block text-[11px]">Full Name</span>
                  <p className="font-bold text-stone-900">{currentUser.name}</p>
                </div>
                <div>
                  <span className="text-stone-500 block text-[11px]">Phone Number</span>
                  <p className="font-bold text-stone-900">{currentUser.phone}</p>
                </div>
                <div>
                  <span className="text-stone-500 block text-[11px]">Email Address</span>
                  <p className="font-bold text-stone-900">{currentUser.email}</p>
                </div>
              </div>
            </div>

            {/* No-Show Policy Tracker (Requirement 6) */}
            <div
              className={`p-4 rounded-2xl border ${
                currentUser.noShowCount >= 3
                  ? 'bg-rose-50 border-rose-300 text-rose-950'
                  : 'bg-emerald-50 border-emerald-300 text-emerald-950'
              }`}
            >
              <div className="flex items-center gap-2 mb-1.5">
                {currentUser.noShowCount >= 3 ? (
                  <AlertTriangle className="w-5 h-5 text-rose-600" />
                ) : (
                  <ShieldCheck className="w-5 h-5 text-emerald-600" />
                )}
                <h4 className="font-bold text-sm">
                  Palmnest Guest Trust Level: {currentUser.noShowCount >= 3 ? 'Restricted' : 'High Trust'}
                </h4>
              </div>

              <p className="text-stone-700 leading-relaxed">
                Recorded No-Shows in Lafia: <b>{currentUser.noShowCount}</b>
              </p>

              {currentUser.noShowCount >= 3 ? (
                <div className="mt-2 text-[11px] bg-white p-2.5 rounded-xl border border-rose-200 text-rose-900 space-y-1">
                  <p className="font-bold">Pay-at-Hotel Option Blocked:</p>
                  <p>
                    Requirement 6: Users with 3 or more repeated no-shows must pay 100% upfront via Paystack. The 1-hour secure hold fee option is disabled for your account.
                  </p>
                </div>
              ) : (
                <p className="text-[11px] text-stone-600 mt-1">
                  You are eligible for both full Paystack checkout and 1-hour secure hold reservations. Keep arriving on time to preserve high-trust status.
                </p>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: SWITCH PERSONA (Guest, No-show guest, Hotel Owner, Admin) */}
        {activeTab === 'switch_role' && (
          <div className="p-5 overflow-y-auto space-y-3 flex-1 text-xs">
            <p className="text-stone-600">
              Quickly switch between accounts to test the entire Palmnest Lafia ecosystem:
            </p>

            {allUsers.map((user) => {
              const isSelected = user.id === currentUser.id;
              return (
                <button
                  key={user.id}
                  onClick={() => onSwitchUser(user)}
                  className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between transition-all cursor-pointer ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-600/30'
                      : 'border-stone-200 bg-white hover:bg-stone-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-stone-900">{user.name}</span>
                      <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-stone-200 text-stone-800 uppercase">
                        {user.role}
                      </span>
                      {user.noShowCount >= 3 && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] bg-rose-100 text-rose-800 font-bold border border-rose-200">
                          3 No-Shows
                        </span>
                      )}
                    </div>
                    <p className="text-stone-500 text-[11px] mt-0.5">{user.email}</p>
                  </div>
                  {isSelected && <CheckCircle2 className="w-5 h-5 text-emerald-700" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Receipt Modal Subview */}
        {selectedReceiptBooking && (
          <ReceiptModal
            booking={selectedReceiptBooking}
            onClose={() => setSelectedReceiptBooking(null)}
          />
        )}
      </div>
    </div>
  );
};
