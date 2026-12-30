import React, { useState } from 'react';
import { Booking, ConciergeOrder, User } from '../types';
import { formatNaira, evaluateCancellationRefund } from '../utils/bookingRules';
import { ReceiptModal } from './ReceiptModal';
import {
  ShieldCheck,
  AlertTriangle,
  Receipt,
  RotateCcw,
  Building,
  Layers,
  ChevronRight,
  ShoppingBag,
  Crown,
  Briefcase,
  UserCheck,
  Home,
  Users,
  X,
  CheckCircle2,
} from 'lucide-react';

interface ProfileViewProps {
  currentUser: User;
  allUsers: User[];
  bookings: Booking[];
  conciergeOrders: ConciergeOrder[];
  onCancelBooking: (bookingId: string) => void;
  onSwitchRolePortal: (user: User, targetRoute: string) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  currentUser,
  allUsers,
  bookings,
  conciergeOrders,
  onCancelBooking,
  onSwitchRolePortal,
}) => {
  const [activeSection, setActiveSection] = useState<'bookings' | 'orders' | 'trust'>('bookings');
  const [selectedReceiptBooking, setSelectedReceiptBooking] = useState<Booking | null>(null);
  const [showPortalDrawer, setShowPortalDrawer] = useState(false);

  const userBookings = bookings.filter((b) => b.userId === currentUser.id);
  const userOrders = conciergeOrders.filter((o) => o.guestUserId === currentUser.id);

  // Build 6 clean role shortcuts for the Portal & Role Switcher drawer
  const rolePortalCards = [
    {
      label: 'Guest Consumer App',
      roleName: 'Guest',
      route: '/',
      desc: 'Browse hotels, 3D tours, dining, malls & apartments',
      icon: Users,
      user: allUsers.find((u) => u.role === 'guest' && u.noShowCount === 0) || allUsers[0],
    },
    {
      label: 'Platform Owner (Super Admin)',
      roleName: 'Super Admin',
      route: '/admin',
      desc: 'Edit CMS, 3D media, staff permissions, ads & View As...',
      icon: Crown,
      user: allUsers.find((u) => u.role === 'super_admin') || allUsers[0],
    },
    {
      label: 'Platform Staff Workspace',
      roleName: 'Platform Staff',
      route: '/staff',
      desc: 'Dynamic workspace scoped to assigned staff permissions',
      icon: Briefcase,
      user: allUsers.find((u) => u.role === 'staff') || allUsers[0],
    },
    {
      label: 'Hotel Owner Dashboard',
      roleName: 'Hotel Owner',
      route: '/owner',
      desc: 'Tenant-isolated analytics, expenses, receptionists & white-label',
      icon: Building,
      user: allUsers.find((u) => u.role === 'hotel_owner') || allUsers[0],
    },
    {
      label: 'Receptionist (Front Desk)',
      roleName: 'Receptionist',
      route: '/desk',
      desc: 'Shared live calendar, walk-in generator & one-time QR check-in',
      icon: UserCheck,
      user: allUsers.find((u) => u.role === 'receptionist') || allUsers[0],
    },
    {
      label: 'Rent House Landlord Portal',
      roleName: 'Landlord',
      route: '/landlord',
      desc: 'Manage apartments, 3D tours, tenant inquiries & rent earnings',
      icon: Home,
      user: allUsers.find((u) => u.role === 'landlord') || allUsers[0],
    },
  ];

  const handleCancelClick = (booking: Booking) => {
    const evalRes = evaluateCancellationRefund(booking);
    if (
      window.confirm(
        `Cancel reservation ${booking.bookingCode}?\n\n${evalRes.policyNote}${
          evalRes.eligible ? `\nRefund: ${formatNaira(evalRes.refundAmount)}` : ''
        }`
      )
    ) {
      onCancelBooking(booking.id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto pb-24 md:pb-12 space-y-6 animate-in fade-in">
      {/* Guest Header Card */}
      <div className="bg-gradient-to-br from-[#173B27] to-[#0f291b] text-white rounded-3xl p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#B8863B] text-white font-black text-xl flex items-center justify-center shadow">
            {currentUser.name.charAt(0)}
          </div>
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-[#E3BA73]">
              {currentUser.role.replace('_', ' ')}
            </span>
            <h1 className="text-xl font-black font-serif mt-1">{currentUser.name}</h1>
            <p className="text-xs text-stone-300">
              {currentUser.email} • {currentUser.phone}
            </p>
          </div>
        </div>

        {/* Compact Portal & Role Switcher Trigger (Preview/Demo Mode) */}
        <button
          onClick={() => setShowPortalDrawer(true)}
          className="px-4 py-3 rounded-2xl bg-[#B8863B] hover:bg-[#9f7230] text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer shrink-0"
        >
          <Layers className="w-4 h-4" />
          <span>Portal &amp; Role Switcher</span>
          <span className="text-[9px] px-1.5 py-0.5 rounded bg-black/25 uppercase tracking-wider">
            Preview
          </span>
        </button>
      </div>

      {/* Section Tabs */}
      <div className="flex bg-white p-1.5 rounded-2xl border border-stone-200 shadow-xs text-xs font-bold">
        <button
          onClick={() => setActiveSection('bookings')}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeSection === 'bookings' ? 'bg-[#173B27] text-white' : 'text-stone-600'
          }`}
        >
          My Stays &amp; QR ({userBookings.length})
        </button>
        <button
          onClick={() => setActiveSection('orders')}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeSection === 'orders' ? 'bg-[#173B27] text-white' : 'text-stone-600'
          }`}
        >
          Concierge Orders ({userOrders.length})
        </button>
        <button
          onClick={() => setActiveSection('trust')}
          className={`flex-1 py-2.5 rounded-xl transition-all cursor-pointer ${
            activeSection === 'trust' ? 'bg-[#173B27] text-white' : 'text-stone-600'
          }`}
        >
          Account &amp; Trust
        </button>
      </div>

      {/* SECTION 1: BOOKINGS */}
      {activeSection === 'bookings' && (
        <div className="space-y-4">
          {userBookings.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 text-xs text-stone-500">
              <Building className="w-10 h-10 mx-auto text-stone-300 mb-2" />
              <p className="font-bold text-stone-800">No Reservations Yet</p>
              <p className="mt-1">Book any verified hotel room to receive your One-Time QR Code here.</p>
            </div>
          ) : (
            userBookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-mono font-black text-stone-900 bg-[#F9F7F1] px-2.5 py-0.5 rounded-lg border border-stone-300">
                        {b.bookingCode}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-bold text-[10px] uppercase ${
                          b.qrUsed
                            ? 'bg-stone-200 text-stone-700'
                            : b.status === 'confirmed_paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : b.status === 'hold_active'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {b.qrUsed ? 'Checked In (QR Used)' : b.status.replace('_', ' ')}
                      </span>
                    </div>
                    <h3 className="font-bold text-sm text-stone-900 font-serif">{b.hotelName}</h3>
                    <p className="text-stone-600">
                      {b.roomName} • {b.checkInDate} to {b.checkOutDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="font-mono font-black text-base text-[#173B27]">
                      {formatNaira(b.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-stone-100">
                  <button
                    onClick={() => setSelectedReceiptBooking(b)}
                    className="flex-1 py-2.5 rounded-xl bg-[#173B27] text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Receipt className="w-3.5 h-3.5" />
                    <span>Show One-Time QR &amp; Receipt</span>
                  </button>
                  {b.status === 'confirmed_paid' && !b.qrUsed && (
                    <button
                      onClick={() => handleCancelClick(b)}
                      className="py-2.5 px-3.5 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-700 font-bold text-xs flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SECTION 2: CONCIERGE ORDERS */}
      {activeSection === 'orders' && (
        <div className="space-y-4">
          {userOrders.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center border border-stone-200 text-xs text-stone-500">
              <ShoppingBag className="w-10 h-10 mx-auto text-stone-300 mb-2" />
              <p className="font-bold text-stone-800">No Concierge Orders Yet</p>
              <p className="mt-1">Order food or mall essentials from the Dining or Malls tabs.</p>
            </div>
          ) : (
            userOrders.map((ord) => (
              <div
                key={ord.id}
                className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <span className="font-mono font-black text-[#173B27]">{ord.orderCode}</span>
                    <h4 className="font-bold text-sm text-stone-900">{ord.vendorName}</h4>
                    <p className="text-[11px] text-stone-500">
                      Deliver to: {ord.deliveryLocation} {ord.roomNumber ? `(${ord.roomNumber})` : ''}
                    </p>
                  </div>
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-extrabold ${
                      ord.status === 'Delivered'
                        ? 'bg-emerald-100 text-emerald-800'
                        : ord.status === 'Out for Delivery'
                        ? 'bg-sky-100 text-sky-800'
                        : ord.status === 'Purchasing'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-stone-100 text-stone-700'
                    }`}
                  >
                    {ord.status}
                  </span>
                </div>
                <div className="bg-[#F9F7F1] p-2.5 rounded-xl border border-stone-200 space-y-1">
                  {ord.items.map((it) => (
                    <div key={it.id} className="flex justify-between">
                      <span>
                        {it.qty}× {it.name}
                      </span>
                      <span className="font-mono font-bold">{formatNaira(it.price * it.qty)}</span>
                    </div>
                  ))}
                  <div className="flex justify-between pt-1.5 border-t border-stone-200 font-black text-[#173B27]">
                    <span>Total (incl. Concierge Fee)</span>
                    <span className="font-mono">{formatNaira(ord.totalAmount)}</span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SECTION 3: TRUST & NO-SHOW STATUS */}
      {activeSection === 'trust' && (
        <div className="bg-white rounded-3xl p-5 border border-stone-200 space-y-4 text-xs">
          <div
            className={`p-4 rounded-2xl border ${
              currentUser.noShowCount >= 3
                ? 'bg-rose-50 border-rose-300 text-rose-950'
                : 'bg-emerald-50 border-emerald-300 text-emerald-950'
            }`}
          >
            <div className="flex items-center gap-2 mb-1">
              {currentUser.noShowCount >= 3 ? (
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              ) : (
                <ShieldCheck className="w-5 h-5 text-[#173B27]" />
              )}
              <h4 className="font-bold text-sm">
                Guest Trust Standing: {currentUser.noShowCount >= 3 ? 'Restricted' : 'Verified High Trust'}
              </h4>
            </div>
            <p>Recorded No-Shows: <b>{currentUser.noShowCount}</b></p>
            <p className="text-[11px] text-stone-600 mt-1">
              {currentUser.noShowCount >= 3
                ? 'Accounts with 3 or more no-shows must pay 100% upfront via Paystack.'
                : 'Eligible for both full Paystack checkout and 1-hour secure-hold bookings.'}
            </p>
          </div>
        </div>
      )}

      {/* COMPACT PORTAL & ROLE SWITCHER DRAWER (PREVIEW / DEMO MODE) */}
      {showPortalDrawer && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-stone-950/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#F9F7F1] w-full sm:max-w-lg rounded-t-3xl sm:rounded-3xl border border-stone-200 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
            <div className="bg-[#173B27] text-white p-4 flex items-center justify-between shrink-0">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-base font-serif">Portal &amp; Role Switcher</h3>
                  <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#B8863B] text-white">
                    Preview / Demo Mode
                  </span>
                </div>
                <p className="text-[11px] text-stone-200 mt-0.5">
                  Test every Palmnests portal smoothly until live Supabase Auth is connected.
                </p>
              </div>
              <button
                onClick={() => setShowPortalDrawer(false)}
                aria-label="Close portal switcher"
                className="p-1.5 rounded-full text-stone-200 hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 overflow-y-auto space-y-2.5 flex-1">
              {rolePortalCards.map((card) => {
                const Icon = card.icon;
                const isActive = currentUser.role === card.user.role;
                return (
                  <button
                    key={card.route}
                    onClick={() => {
                      setShowPortalDrawer(false);
                      onSwitchRolePortal(card.user, card.route);
                    }}
                    className={`w-full p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white border-[#173B27] ring-2 ring-[#173B27]/15 shadow-sm'
                        : 'bg-white border-stone-200 hover:border-[#B8863B]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#173B27]/10 text-[#173B27] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="font-bold text-xs text-stone-900">{card.label}</span>
                          <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-stone-100 text-[#173B27] font-bold">
                            {card.route}
                          </span>
                        </div>
                        <p className="text-[11px] text-stone-500 truncate mt-0.5">{card.desc}</p>
                      </div>
                    </div>
                    {isActive ? (
                      <CheckCircle2 className="w-5 h-5 text-[#173B27] shrink-0" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {selectedReceiptBooking && (
        <ReceiptModal
          booking={selectedReceiptBooking}
          onClose={() => setSelectedReceiptBooking(null)}
        />
      )}
    </div>
  );
};
