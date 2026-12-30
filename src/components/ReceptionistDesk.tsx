import React, { useMemo, useState } from 'react';
import { usePalmnests } from '../store/PalmnestsStore';
import { Booking } from '../types';
import {
  filterByHotelTenant,
  formatNaira,
  getRoomAvailableUnits,
} from '../utils/bookingRules';
import { QrCodeSvg } from './QrCodeSvg';
import {
  AlertOctagon,
  Calendar,
  CheckCircle2,
  KeyRound,
  Lock,
  Plus,
  QrCode,
  ScanLine,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

export const ReceptionistDesk: React.FC = () => {
  const {
    currentUser,
    hotels,
    bookings,
    createWalkInBooking,
    verifyQrOrCode,
    approveQrCheckIn,
    blockRoomDate,
  } = usePalmnests();

  // Strictly scoped to this Receptionist's hotel_id (Financial / Owner Earnings completely hidden)
  const activeHotel = useMemo(() => {
    if (currentUser.hotel_id) {
      return hotels.find((h) => h.hotel_id === currentUser.hotel_id) || hotels[0];
    }
    return hotels[0];
  }, [hotels, currentUser]);

  const [activeTab, setActiveTab] = useState<'qr' | 'walkin' | 'calendar'>('qr');

  // QR / Booking Number Verifier State
  const [scanInput, setScanInput] = useState('');
  const [verificationState, setVerificationState] = useState<{
    status: 'idle' | 'not_found' | 'wrong_hotel' | 'already_used' | 'cancelled' | 'valid' | 'checked_in_now';
    message: string;
    booking?: Booking;
  }>({ status: 'idle', message: '' });

  // Walk-In Generator State
  const todayIso = new Date().toISOString().split('T')[0];
  const tomorrowIso = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [walkInRoomId, setWalkInRoomId] = useState(activeHotel?.rooms[0]?.id || '');
  const [walkInGuestName, setWalkInGuestName] = useState('');
  const [walkInGuestPhone, setWalkInGuestPhone] = useState('+234 80');
  const [walkInCheckIn, setWalkInCheckIn] = useState(todayIso);
  const [walkInCheckOut, setWalkInCheckOut] = useState(tomorrowIso);
  const [walkInGuests, setWalkInGuests] = useState(1);
  const [walkInPaid, setWalkInPaid] = useState(true);
  const [generatedWalkIn, setGeneratedWalkIn] = useState<Booking | null>(null);

  if (!activeHotel) {
    return (
      <div className="max-w-3xl mx-auto bg-white rounded-3xl p-8 text-center border border-stone-200 text-xs">
        No property assigned to this front desk account.
      </div>
    );
  }

  const hotelBookings = filterByHotelTenant(bookings, activeHotel.hotel_id);
  const selectedWalkInRoom =
    activeHotel.rooms.find((r) => r.id === walkInRoomId) || activeHotel.rooms[0];

  const handleVerifyScan = (codeOverride?: string) => {
    const query = (codeOverride ?? scanInput).trim();
    if (!query) return;
    setScanInput(query);
    const res = verifyQrOrCode(query, activeHotel.hotel_id);
    setVerificationState({
      status: res.status,
      message: res.message,
      booking: res.booking,
    });
  };

  const handleApproveCheckIn = () => {
    if (!verificationState.booking) return;
    const res = approveQrCheckIn(verificationState.booking.id);
    if (res.success) {
      setVerificationState({
        status: 'checked_in_now',
        message: res.message,
        booking: res.booking,
      });
    } else {
      setVerificationState({
        status: 'already_used',
        message: res.message,
        booking: res.booking,
      });
    }
  };

  const handleCreateWalkIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWalkInRoom || !walkInGuestName.trim()) return;
    const d1 = new Date(walkInCheckIn);
    const d2 = new Date(walkInCheckOut);
    const nights = Math.max(1, Math.round((d2.getTime() - d1.getTime()) / (1000 * 60 * 60 * 24)));
    const created = createWalkInBooking({
      hotel: activeHotel,
      room: selectedWalkInRoom,
      guestName: walkInGuestName.trim(),
      guestPhone: walkInGuestPhone.trim() || '+234 800 000 0000',
      checkInDate: walkInCheckIn,
      checkOutDate: walkInCheckOut,
      nights,
      guests: walkInGuests,
      paymentCollected: walkInPaid,
    });
    setGeneratedWalkIn(created);
    setWalkInGuestName('');
    setWalkInGuestPhone('+234 80');
  };

  const next7Days = Array.from({ length: 7 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + idx);
    return {
      iso: d.toISOString().split('T')[0],
      label: idx === 0 ? 'Today' : d.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric' }),
    };
  });

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-6 animate-in fade-in">
      {/* Front Desk Header (No Financial / Earnings Info Displayed) */}
      <div className="bg-gradient-to-br from-[#173B27] to-[#0f291b] text-white rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#B8863B] text-white flex items-center gap-1">
                <KeyRound className="w-3 h-3" /> Front Desk Portal
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-stone-100 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Property Scoped: {activeHotel.hotel_id}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-serif tracking-tight">
              {activeHotel.name} — Reception
            </h1>
            <p className="text-xs text-stone-200 mt-1">
              One-Time QR Check-In, Walk-In Booking Generator &amp; Live Shared Room Calendar
            </p>
          </div>
          <div className="bg-white/10 border border-white/15 rounded-2xl px-4 py-2.5 text-xs">
            <div className="text-[10px] uppercase tracking-wider text-[#E3BA73] font-bold">
              Active Staff
            </div>
            <div className="font-bold text-white">{currentUser.name}</div>
          </div>
        </div>
      </div>

      {/* Portal Tabs */}
      <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl border border-stone-200 shadow-xs text-xs font-extrabold">
        <button
          onClick={() => setActiveTab('qr')}
          className={`py-3 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'qr' ? 'bg-[#173B27] text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <QrCode className="w-4 h-4" />
          <span>QR &amp; Code Check-In</span>
        </button>
        <button
          onClick={() => setActiveTab('walkin')}
          className={`py-3 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'walkin' ? 'bg-[#173B27] text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Plus className="w-4 h-4" />
          <span>Walk-In Generator</span>
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`py-3 px-2 rounded-xl flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
            activeTab === 'calendar' ? 'bg-[#173B27] text-white shadow-sm' : 'text-stone-600 hover:text-stone-900'
          }`}
        >
          <Calendar className="w-4 h-4" />
          <span>Shared Calendar</span>
        </button>
      </div>

      {/* TAB 1: ONE-TIME QR & BOOKING NUMBER VERIFIER */}
      {activeTab === 'qr' && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-5">
            <div>
              <h2 className="font-bold text-lg font-serif text-stone-900 flex items-center gap-2">
                <ScanLine className="w-5 h-5 text-[#173B27]" />
                <span>Verify One-Time QR or Booking Number</span>
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Scan the guest&apos;s QR code or enter their Booking Number (e.g., PN-84920). Each QR code works strictly once.
              </p>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleVerifyScan();
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                value={scanInput}
                onChange={(e) => setScanInput(e.target.value)}
                placeholder="Enter Booking Number (PN-84920) or scan QR token..."
                className="flex-1 px-4 py-3 rounded-2xl border border-stone-300 bg-[#F9F7F1] font-mono font-bold text-sm uppercase outline-none focus:border-[#173B27]"
              />
              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-extrabold text-xs shadow-sm cursor-pointer"
              >
                Verify QR
              </button>
            </form>

            {/* Quick Tap Demo Codes for This Hotel */}
            <div className="space-y-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-stone-400">
                Quick-Test Reservations at {activeHotel.name}:
              </span>
              <div className="flex flex-wrap gap-2">
                {hotelBookings.slice(0, 4).map((b) => (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => handleVerifyScan(b.bookingCode)}
                    className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold cursor-pointer transition-all ${
                      b.qrUsed
                        ? 'bg-rose-50 border-rose-200 text-rose-700'
                        : 'bg-[#F9F7F1] border-stone-200 text-[#173B27] hover:border-[#B8863B]'
                    }`}
                  >
                    {b.bookingCode} ({b.qrUsed ? 'USED' : 'ACTIVE'})
                  </button>
                ))}
              </div>
            </div>

            {/* VERIFICATION RESULT PANELS */}
            {verificationState.status === 'already_used' && (
              <div
                role="alert"
                className="p-5 rounded-3xl bg-rose-600 text-white shadow-lg border-2 border-rose-800 space-y-2 animate-in fade-in"
              >
                <div className="flex items-center gap-2.5">
                  <AlertOctagon className="w-7 h-7 shrink-0 text-white" />
                  <div>
                    <h3 className="font-black text-base uppercase tracking-wide">
                      QR Code Already Used / Expired
                    </h3>
                    <p className="text-xs text-rose-100 mt-0.5">{verificationState.message}</p>
                  </div>
                </div>
                {verificationState.booking?.qrUsedAt && (
                  <div className="text-[11px] bg-black/20 px-3 py-2 rounded-xl font-mono">
                    Redeemed at:{' '}
                    {new Date(verificationState.booking.qrUsedAt).toLocaleString('en-NG')} • Guest:{' '}
                    {verificationState.booking.userName}
                  </div>
                )}
              </div>
            )}

            {(verificationState.status === 'not_found' ||
              verificationState.status === 'wrong_hotel' ||
              verificationState.status === 'cancelled') && (
              <div
                role="alert"
                className="p-4 rounded-2xl bg-amber-50 border-2 border-amber-300 text-amber-950 flex items-start gap-2.5 text-xs"
              >
                <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-extrabold">Verification Blocked</h4>
                  <p className="mt-0.5">{verificationState.message}</p>
                </div>
              </div>
            )}

            {verificationState.status === 'checked_in_now' && verificationState.booking && (
              <div className="p-5 rounded-3xl bg-emerald-50 border-2 border-emerald-400 text-emerald-950 space-y-3">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-6 h-6 text-[#173B27]" />
                  <div>
                    <h3 className="font-black text-sm text-[#173B27]">
                      Check-In Approved — One-Time QR Invalidated
                    </h3>
                    <p className="text-xs text-emerald-900">{verificationState.message}</p>
                  </div>
                </div>
                <div className="flex items-center justify-between bg-white p-3 rounded-2xl border border-emerald-200 text-xs">
                  <span>
                    Scanning <b>{verificationState.booking.bookingCode}</b> again will now trigger a
                    red expiry alert.
                  </span>
                  <button
                    type="button"
                    onClick={() => handleVerifyScan(verificationState.booking?.bookingCode)}
                    className="px-3 py-1.5 rounded-xl bg-rose-600 text-white font-bold text-[11px] shrink-0 cursor-pointer"
                  >
                    Test Re-Scan
                  </button>
                </div>
              </div>
            )}

            {verificationState.status === 'valid' && verificationState.booking && (
              <div className="p-5 rounded-3xl bg-[#F9F7F1] border-2 border-[#173B27] space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                      Valid One-Time QR
                    </span>
                    <h3 className="text-lg font-black font-serif text-stone-900 mt-1">
                      {verificationState.booking.userName}
                    </h3>
                    <p className="text-xs text-stone-600">
                      {verificationState.booking.roomName} • {verificationState.booking.checkInDate}{' '}
                      to {verificationState.booking.checkOutDate}
                    </p>
                    <p className="text-[11px] text-stone-500 mt-0.5">
                      Code: <b className="font-mono">{verificationState.booking.bookingCode}</b> •{' '}
                      Channel:{' '}
                      <b>
                        {verificationState.booking.source === 'walk_in'
                          ? 'Front Desk Walk-In'
                          : 'Palmnests App'}
                      </b>
                    </p>
                  </div>

                  {/* Optional Guest Verification Selfie */}
                  {verificationState.booking.selfiePreviewUrl && (
                    <div className="text-center shrink-0">
                      <img
                        src={verificationState.booking.selfiePreviewUrl}
                        alt="Guest Verification Selfie"
                        className="w-20 h-20 rounded-2xl object-cover border-2 border-[#B8863B] shadow-md mx-auto"
                      />
                      <span className="text-[10px] font-extrabold text-[#173B27] mt-1 block">
                        Guest Selfie ID
                      </span>
                    </div>
                  )}
                </div>

                {verificationState.booking.selfiePreviewUrl && (
                  <div className="p-2.5 rounded-xl bg-white border border-stone-200 text-[11px] text-stone-700 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#B8863B] shrink-0" />
                    <span>
                      Optional Face Verification attached by guest — visually match with guest at
                      the desk before issuing room key.
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleApproveCheckIn}
                  className="w-full py-3.5 rounded-2xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <UserCheck className="w-5 h-5" />
                  <span>Approve Check-In &amp; Invalidate One-Time QR</span>
                </button>
              </div>
            )}
          </div>

          {/* Arrivals Queue Sidebar */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-3 h-fit">
            <h3 className="font-bold text-sm font-serif text-stone-900">
              Property Arrivals &amp; Active Stays ({hotelBookings.length})
            </h3>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {hotelBookings.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => handleVerifyScan(b.bookingCode)}
                  className="w-full text-left p-3 rounded-2xl bg-[#F9F7F1] border border-stone-200 hover:border-[#173B27] transition-all cursor-pointer text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-black text-[#173B27]">{b.bookingCode}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        b.qrUsed
                          ? 'bg-stone-200 text-stone-700'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {b.qrUsed ? 'Checked In' : 'Pending Check-In'}
                    </span>
                  </div>
                  <div className="font-bold text-stone-900 mt-1">{b.userName}</div>
                  <div className="text-[11px] text-stone-500">
                    {b.roomName} • {b.source === 'walk_in' ? 'Walk-In' : 'App Booking'}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: WALK-IN BOOKING GENERATOR */}
      {activeTab === 'walkin' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleCreateWalkIn}
            className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4 text-xs"
          >
            <div>
              <h2 className="font-bold text-lg font-serif text-stone-900">
                Create In-Hotel Walk-In Booking
              </h2>
              <p className="text-stone-500 mt-0.5">
                Immediately blocks the room on the shared Palmnests consumer calendar and issues an
                on-screen Booking Number.
              </p>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Room Type</label>
              <select
                value={selectedWalkInRoom?.id || ''}
                onChange={(e) => setWalkInRoomId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 bg-[#F9F7F1] font-bold outline-none"
              >
                {activeHotel.rooms.map((r) => {
                  const avail = getRoomAvailableUnits(r, hotelBookings, walkInCheckIn);
                  return (
                    <option key={r.id} value={r.id}>
                      {r.name} — {formatNaira(r.pricePerNight)}/night ({avail} left today)
                    </option>
                  );
                })}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Guest Full Name</label>
                <input
                  type="text"
                  value={walkInGuestName}
                  onChange={(e) => setWalkInGuestName(e.target.value)}
                  placeholder="e.g. Alhaji Musa Danladi"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Guest Phone</label>
                <input
                  type="tel"
                  value={walkInGuestPhone}
                  onChange={(e) => setWalkInGuestPhone(e.target.value)}
                  placeholder="+234 803 000 0000"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Check-In</label>
                <input
                  type="date"
                  value={walkInCheckIn}
                  onChange={(e) => setWalkInCheckIn(e.target.value)}
                  className="w-full px-2.5 py-2.5 rounded-xl border border-stone-300 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Check-Out</label>
                <input
                  type="date"
                  value={walkInCheckOut}
                  onChange={(e) => setWalkInCheckOut(e.target.value)}
                  className="w-full px-2.5 py-2.5 rounded-xl border border-stone-300 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Guests</label>
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={walkInGuests}
                  onChange={(e) => setWalkInGuests(Number(e.target.value))}
                  className="w-full px-2.5 py-2.5 rounded-xl border border-stone-300 outline-none font-mono"
                />
              </div>
            </div>

            <label className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#F9F7F1] border border-stone-200 cursor-pointer">
              <input
                type="checkbox"
                checked={walkInPaid}
                onChange={(e) => setWalkInPaid(e.target.checked)}
                className="w-4 h-4 accent-[#173B27]"
              />
              <span className="font-bold text-stone-800">
                Payment collected at Front Desk (POS / Cash / Bank Transfer)
              </span>
            </label>

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-extrabold text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer"
            >
              <Users className="w-4 h-4" />
              <span>Generate Walk-In Booking Number &amp; Sync Inventory</span>
            </button>
          </form>

          {/* Large On-Screen Booking Number Output */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs flex flex-col justify-center items-center text-center">
            {generatedWalkIn ? (
              <div className="w-full space-y-4 animate-in fade-in">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800">
                    Walk-In Confirmed • Inventory Synced
                  </span>
                  <button
                    type="button"
                    onClick={() => setGeneratedWalkIn(null)}
                    className="p-1 text-stone-400 hover:text-stone-700 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="p-6 rounded-3xl bg-[#173B27] text-white shadow-lg">
                  <span className="text-[11px] uppercase tracking-widest text-[#E3BA73] font-bold">
                    Guest Booking Number
                  </span>
                  <div className="text-4xl sm:text-5xl font-mono font-black tracking-wider mt-1">
                    {generatedWalkIn.bookingCode}
                  </div>
                  <p className="text-xs text-stone-200 mt-2">
                    {generatedWalkIn.userName} • {generatedWalkIn.roomName}
                  </p>
                </div>

                <div className="flex flex-col items-center gap-2">
                  <QrCodeSvg value={generatedWalkIn.qrToken} used={generatedWalkIn.qrUsed} size={132} />
                  <p className="text-[11px] text-stone-500">
                    Guest may photograph this Booking Number &amp; One-Time QR code at reception.
                  </p>
                </div>
              </div>
            ) : (
              <div className="py-12 text-stone-400 space-y-2 max-w-xs">
                <QrCode className="w-12 h-12 mx-auto text-stone-300" />
                <p className="font-bold text-stone-700 text-sm">Walk-In Ticket Preview</p>
                <p className="text-xs">
                  Submit a walk-in guest on the left to generate a large on-screen Booking Number
                  and automatically block room availability in the consumer app.
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SHARED LIVE AVAILABILITY CALENDAR */}
      {activeTab === 'calendar' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-5">
          <div>
            <h2 className="font-bold text-lg font-serif text-stone-900">
              Shared Live Room Availability (Next 7 Days)
            </h2>
            <p className="text-xs text-stone-500 mt-0.5">
              Synced instantaneously between Palmnests App guests and Front Desk Walk-Ins. Tap any
              date to manually close or reopen inventory.
            </p>
          </div>

          <div className="space-y-4">
            {activeHotel.rooms.map((room) => (
              <div
                key={room.id}
                className="p-4 rounded-2xl bg-[#F9F7F1] border border-stone-200 space-y-3"
              >
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div>
                    <h3 className="font-bold text-sm text-stone-900">{room.name}</h3>
                    <p className="text-[11px] text-stone-500">
                      {room.sizeSqm} sqm • {room.totalInventory} total units
                    </p>
                  </div>
                  <span className="font-mono font-bold text-xs text-[#173B27]">
                    {formatNaira(room.pricePerNight)}/night
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {next7Days.map((day) => {
                    const isBlocked = room.blockedDates.includes(day.iso);
                    const remaining = getRoomAvailableUnits(room, hotelBookings, day.iso);
                    return (
                      <button
                        key={day.iso}
                        type="button"
                        onClick={() => blockRoomDate(activeHotel.id, room.id, day.iso)}
                        className={`p-2 rounded-xl border text-center transition-all cursor-pointer ${
                          isBlocked
                            ? 'bg-rose-50 border-rose-300 text-rose-800'
                            : remaining === 0
                            ? 'bg-amber-50 border-amber-300 text-amber-900'
                            : 'bg-white border-stone-200 text-stone-800 hover:border-[#173B27]'
                        }`}
                      >
                        <div className="text-[10px] font-bold truncate">{day.label}</div>
                        <div className="font-mono font-black text-xs mt-0.5">
                          {isBlocked ? 'Closed' : `${remaining}/${room.totalInventory}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
