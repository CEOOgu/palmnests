import React, { useState } from 'react';
import { Hotel, Restaurant, Booking, User, SystemSettings } from '../types';
import { formatNaira, calculateCommission } from '../utils/bookingRules';
import {
  ShieldAlert,
  Percent,
  CheckCircle2,
  XCircle,
  Users,
  Building,
  DollarSign,
  AlertTriangle,
  RotateCcw,
  Sliders,
  ShieldCheck,
  Ban,
  UserCheck,
} from 'lucide-react';

interface AdminPanelProps {
  hotels: Hotel[];
  restaurants: Restaurant[];
  bookings: Booking[];
  users: User[];
  settings: SystemSettings;
  onUpdateCommissionRate: (rate: number) => void;
  onApproveHotel: (hotelId: string) => void;
  onRejectHotel: (hotelId: string) => void;
  onApproveRestaurant: (restaurantId: string) => void;
  onToggleUserBan: (userId: string) => void;
  onProcessRefund: (bookingId: string) => void;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  hotels,
  restaurants,
  bookings,
  users,
  settings,
  onUpdateCommissionRate,
  onApproveHotel,
  onRejectHotel,
  onApproveRestaurant,
  onToggleUserBan,
  onProcessRefund,
}) => {
  const [activeTab, setActiveTab] = useState<'approvals' | 'bookings' | 'users' | 'settings'>('settings');
  const [rateSlider, setRateSlider] = useState(settings.commissionRate);

  // Platform totals
  const totalVolume = bookings.reduce((sum, b) => sum + b.totalAmount, 0);
  const platformRevenue = bookings.reduce((sum, b) => {
    if (b.status === 'confirmed_paid' || b.status === 'checked_in' || b.status === 'completed') {
      const { commissionAmount } = calculateCommission(b.totalAmount, settings.commissionRate);
      return sum + commissionAmount;
    }
    return sum;
  }, 0);

  const pendingHotels = hotels.filter((h) => h.status === 'pending');
  const pendingRestaurants = restaurants.filter((r) => r.status === 'pending');

  const handleSaveCommission = () => {
    onUpdateCommissionRate(rateSlider);
    alert(`Palmnest platform commission rate updated to ${(rateSlider * 100).toFixed(1)}%!`);
  };

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-12 animate-in fade-in">
      {/* Header */}
      <div className="mb-6">
        <span className="text-xs uppercase tracking-wider font-extrabold text-stone-900 bg-amber-400 px-3 py-1 rounded-full border border-amber-500 shadow-sm">
          Platform Governance
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif mt-2">
          Palmnest Lafia HQ Administration
        </h1>
        <p className="text-xs sm:text-sm text-stone-600">
          Operator control room for listing approvals, commission rates, fraud protection, and dispute refunds.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm">
          <span className="text-xs text-stone-500 block">Total Volume</span>
          <p className="text-xl font-black text-stone-900 font-mono mt-0.5">
            {formatNaira(totalVolume)}
          </p>
          <span className="text-[10px] text-stone-500">{bookings.length} reservations</span>
        </div>

        <div className="bg-emerald-900 text-stone-50 p-4 rounded-3xl border border-emerald-950 shadow-sm">
          <span className="text-xs text-emerald-200 block">Palmnest Commission Earned</span>
          <p className="text-xl font-black text-amber-300 font-mono mt-0.5">
            {formatNaira(platformRevenue)}
          </p>
          <span className="text-[10px] text-emerald-300">{(settings.commissionRate * 100).toFixed(0)}% Platform Cut</span>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm">
          <span className="text-xs text-stone-500 block">Pending Listings</span>
          <p className="text-xl font-black text-amber-600 mt-0.5">
            {pendingHotels.length + pendingRestaurants.length}
          </p>
          <span className="text-[10px] text-stone-500">Require inspection</span>
        </div>

        <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm">
          <span className="text-xs text-stone-500 block">Active Users</span>
          <p className="text-xl font-black text-stone-900 mt-0.5">{users.length}</p>
          <span className="text-[10px] text-stone-500">
            {users.filter((u) => u.noShowCount >= 3).length} no-show restricted
          </span>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 mb-6 bg-stone-100 p-1 rounded-2xl overflow-x-auto">
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            activeTab === 'settings'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Commission Rate & Rules
        </button>
        <button
          onClick={() => setActiveTab('approvals')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            activeTab === 'approvals'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          Approvals Queue ({pendingHotels.length + pendingRestaurants.length})
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            activeTab === 'bookings'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          All Bookings & Refunds ({bookings.length})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            activeTab === 'users'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          User Accounts & Bans ({users.length})
        </button>
      </div>

      {/* TAB 1: SET COMMISSION RATE (Requirement 11) */}
      {activeTab === 'settings' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6">
          <div className="max-w-xl">
            <div className="flex items-center gap-2 mb-2">
              <Sliders className="w-5 h-5 text-emerald-800" />
              <h2 className="text-lg font-bold text-stone-900">
                Platform Take-Rate (Commission)
              </h2>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed mb-6">
              Requirement 11: Configure the platform commission rate between <b>10% and 15%</b> per booking. This percentage is automatically deducted from gross booking receipts before disbursing hotel partner payouts.
            </p>

            <div className="bg-stone-50 p-6 rounded-2xl border border-stone-200 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-stone-700">Commission Rate</span>
                <span className="text-2xl font-black font-mono text-emerald-800">
                  {(rateSlider * 100).toFixed(1)}%
                </span>
              </div>

              <input
                type="range"
                min="0.10"
                max="0.15"
                step="0.005"
                value={rateSlider}
                onChange={(e) => setRateSlider(parseFloat(e.target.value))}
                className="w-full accent-emerald-800 cursor-pointer"
              />

              <div className="flex justify-between text-[11px] text-stone-500 font-semibold">
                <span>10.0% (Minimum)</span>
                <span>12.5% (Standard)</span>
                <span>15.0% (Maximum Cap)</span>
              </div>

              {/* Live simulation */}
              <div className="pt-3 border-t border-stone-200 text-xs text-stone-600 space-y-1">
                <p className="font-semibold text-stone-800">Payout Example (₦50,000 Reservation):</p>
                <div className="flex justify-between">
                  <span>Palmnest Revenue:</span>
                  <span className="font-bold text-emerald-800 font-mono">
                    {formatNaira(50000 * rateSlider)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Hotel Owner Payout:</span>
                  <span className="font-bold text-stone-900 font-mono">
                    {formatNaira(50000 * (1 - rateSlider))}
                  </span>
                </div>
              </div>

              <button
                onClick={handleSaveCommission}
                className="w-full py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition-all cursor-pointer mt-2"
              >
                Apply & Save Commission Rate
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: APPROVALS QUEUE */}
      {activeTab === 'approvals' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6">
          <h2 className="font-bold text-base text-stone-900">
            Pending Listings Approval
          </h2>

          {pendingHotels.length === 0 && pendingRestaurants.length === 0 ? (
            <div className="p-8 text-center text-xs text-stone-500 bg-stone-50 rounded-2xl border border-dashed border-stone-300">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
              <p className="font-bold text-stone-700">All Lafia Properties Approved</p>
              <p className="mt-0.5">No pending hotel or restaurant listings in the queue.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pendingHotels.map((h) => (
                <div
                  key={h.id}
                  className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 flex items-center justify-between gap-4 text-xs"
                >
                  <div>
                    <span className="font-bold text-sm text-stone-900">{h.name}</span>
                    <p className="text-stone-600">{h.area} • {h.contactPhone}</p>
                    <p className="text-[11px] text-stone-500 mt-1">{h.description}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onRejectHotel(h.id)}
                      className="px-3 py-1.5 rounded-xl border border-rose-300 bg-white hover:bg-rose-50 text-rose-700 font-bold text-xs"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => onApproveHotel(h.id)}
                      className="px-3 py-1.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-white font-bold text-xs shadow-sm"
                    >
                      Approve Hotel
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: ALL BOOKINGS & REFUNDS */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
          <h2 className="font-bold text-base text-stone-900">
            Transaction & Refund Ledger
          </h2>
          <div className="space-y-3">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-bold text-stone-900">{b.bookingCode}</span>
                    <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-stone-200 text-stone-700">
                      {b.status.toUpperCase()}
                    </span>
                    <span className="text-stone-400">•</span>
                    <span className="text-stone-600">{b.hotelName}</span>
                  </div>
                  <p className="font-semibold text-stone-900">{b.userName} ({b.userPhone})</p>
                  <p className="text-stone-500">
                    {b.checkInDate} to {b.checkOutDate} • Paid: {formatNaira(b.amountPaid)}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {b.status === 'confirmed_paid' && (
                    <button
                      onClick={() => onProcessRefund(b.id)}
                      className="px-3 py-1.5 rounded-xl border border-amber-300 bg-white hover:bg-amber-50 text-amber-800 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Issue Policy Refund</span>
                    </button>
                  )}
                  {b.status === 'refunded' && (
                    <span className="px-2.5 py-1 rounded-xl bg-purple-100 text-purple-800 font-bold text-xs">
                      Refunded ({formatNaira(b.refundAmount || b.amountPaid)})
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: USERS & BANS */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
          <h2 className="font-bold text-base text-stone-900">
            Registered Users & Fraud Control
          </h2>
          <div className="space-y-3">
            {users.map((u) => (
              <div
                key={u.id}
                className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-stone-900">{u.name}</span>
                    <span className="px-2 py-0.5 rounded-md font-bold text-[10px] bg-stone-200 text-stone-700 uppercase">
                      {u.role}
                    </span>
                    {u.noShowCount >= 3 && (
                      <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-rose-100 text-rose-800 border border-rose-300">
                        {u.noShowCount} No-Shows (Hold Fee Blocked)
                      </span>
                    )}
                    {u.isBanned && (
                      <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-red-600 text-white">
                        Banned
                      </span>
                    )}
                  </div>
                  <p className="text-stone-600 mt-0.5">{u.email} • {u.phone}</p>
                </div>

                {u.role !== 'admin' && (
                  <button
                    onClick={() => onToggleUserBan(u.id)}
                    className={`px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1 transition-colors cursor-pointer ${
                      u.isBanned
                        ? 'bg-emerald-100 hover:bg-emerald-200 text-emerald-800'
                        : 'border border-rose-300 hover:bg-rose-50 text-rose-700'
                    }`}
                  >
                    {u.isBanned ? (
                      <>
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Unban User</span>
                      </>
                    ) : (
                      <>
                        <Ban className="w-3.5 h-3.5" />
                        <span>Ban User</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
