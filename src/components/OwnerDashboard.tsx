import React, { useState } from 'react';
import { Hotel, Room, Booking, User, LafiaArea } from '../types';
import { formatNaira, calculateCommission } from '../utils/bookingRules';
import {
  Building,
  Plus,
  Calendar,
  CheckCircle2,
  Clock,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  AlertCircle,
  Eye,
  KeyRound,
  Edit,
  X,
  Search,
  Check,
} from 'lucide-react';

interface OwnerDashboardProps {
  currentUser: User;
  hotels: Hotel[];
  bookings: Booking[];
  commissionRate: number;
  onAddHotel: (hotelData: Omit<Hotel, 'id' | 'createdAt' | 'status'>) => void;
  onAddRoom: (hotelId: string, roomData: Omit<Room, 'id'>) => void;
  onVerifyCheckInCode: (bookingCode: string) => { success: boolean; message: string; booking?: Booking };
  onBlockRoomDate: (hotelId: string, roomId: string, date: string) => void;
}

export const OwnerDashboard: React.FC<OwnerDashboardProps> = ({
  currentUser,
  hotels,
  bookings,
  commissionRate,
  onAddHotel,
  onAddRoom,
  onVerifyCheckInCode,
  onBlockRoomDate,
}) => {
  const [activeTab, setActiveTab] = useState<'checkin' | 'bookings' | 'rooms' | 'financials' | 'register'>('checkin');
  const [inputCode, setInputCode] = useState('');
  const [verificationResult, setVerificationResult] = useState<{
    success: boolean;
    message: string;
    booking?: Booking;
  } | null>(null);

  // New room modal
  const [showAddRoomModal, setShowAddRoomModal] = useState(false);
  const [targetHotelId, setTargetHotelId] = useState(hotels[0]?.id || '');
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomType, setNewRoomType] = useState<Room['type']>('deluxe');
  const [newRoomPrice, setNewRoomPrice] = useState(25000);
  const [newRoomBed, setNewRoomBed] = useState('King Bed (6x6)');
  const [newRoomMaxGuests, setNewRoomMaxGuests] = useState(2);
  const [newRoomAppliances, setNewRoomAppliances] = useState('Dual Inverter AC, 43" Smart TV, Mini Fridge, Water Heater');

  // Filter bookings for this owner's hotels
  const ownerHotelIds = hotels.map((h) => h.id);
  const ownerBookings = bookings.filter((b) => ownerHotelIds.includes(b.hotelId));

  // Revenue math
  const totalRevenue = ownerBookings
    .filter((b) => b.status === 'confirmed_paid' || b.status === 'checked_in' || b.status === 'completed')
    .reduce((sum, b) => sum + b.totalAmount, 0);

  const { commissionAmount, ownerPayout } = calculateCommission(totalRevenue, commissionRate);

  const activeHolds = ownerBookings.filter((b) => b.status === 'hold_active');

  const handleVerifyCodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputCode.trim()) return;
    const result = onVerifyCheckInCode(inputCode.trim());
    setVerificationResult(result);
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName || !targetHotelId) return;

    onAddRoom(targetHotelId, {
      hotelId: targetHotelId,
      name: newRoomName,
      type: newRoomType,
      pricePerNight: Number(newRoomPrice),
      bedSize: newRoomBed,
      maxGuests: Number(newRoomMaxGuests),
      appliances: newRoomAppliances.split(',').map((s) => s.trim()),
      amenities: ['24/7 Power', 'Free High Speed Wi-Fi', 'Complimentary Breakfast'],
      photos: [
        'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=800&q=80',
      ],
      panorama360: {
        imageUrl: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1600&q=80',
        caption: `360° Panorama of ${newRoomName}`,
      },
      totalInventory: 5,
      blockedDates: [],
    });

    setShowAddRoomModal(false);
    setNewRoomName('');
    alert(`Room "${newRoomName}" added successfully to your hotel inventory!`);
  };

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-12 animate-in fade-in">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2.5 py-0.5 rounded-md">
            Hotel Partner Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif mt-1">
            Owner Operations Dashboard
          </h1>
          <p className="text-xs text-stone-600">
            Managing properties in Lafia, check-in arrivals, and revenue payouts.
          </p>
        </div>

        {/* Quick check-in shortcut */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('checkin')}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B8863B] hover:bg-[#9E702E] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
          >
            <KeyRound className="w-4 h-4" />
            <span>Verify Arrival Code</span>
          </button>
          <button
            onClick={() => setShowAddRoomModal(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-bold text-xs shadow-md transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Room</span>
          </button>
        </div>
      </div>

      {/* Financial Snapshot KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <div className="bg-white p-5 rounded-3xl border border-stone-200 shadow-sm">
          <div className="flex items-center justify-between text-stone-500 text-xs mb-1">
            <span>Total Gross Bookings</span>
            <DollarSign className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-2xl font-black text-stone-900 font-mono">
            {formatNaira(totalRevenue)}
          </p>
          <p className="text-[11px] text-stone-500 mt-1">
            Across {ownerBookings.length} guest reservations
          </p>
        </div>

        <div className="bg-emerald-50/80 p-5 rounded-3xl border border-emerald-200 shadow-sm">
          <div className="flex items-center justify-between text-emerald-800 text-xs mb-1">
            <span className="font-bold">Net Payout to Hotel</span>
            <TrendingUp className="w-4 h-4 text-emerald-700" />
          </div>
          <p className="text-2xl font-black text-emerald-950 font-mono">
            {formatNaira(ownerPayout)}
          </p>
          <p className="text-[11px] text-emerald-800 mt-1">
            After {(commissionRate * 100).toFixed(0)}% Palmnests commission ({formatNaira(commissionAmount)})
          </p>
        </div>

        <div className="bg-amber-50/80 p-5 rounded-3xl border border-amber-200 shadow-sm">
          <div className="flex items-center justify-between text-amber-800 text-xs mb-1">
            <span className="font-bold">Active 1-Hr Holds</span>
            <Clock className="w-4 h-4 text-amber-700" />
          </div>
          <p className="text-2xl font-black text-amber-950 font-mono">
            {activeHolds.length} Guest{activeHolds.length === 1 ? '' : 's'}
          </p>
          <p className="text-[11px] text-amber-800 mt-1">
            Awaiting arrival & front-desk code verification
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 mb-6 bg-stone-100 p-1 rounded-2xl overflow-x-auto">
        <button
          onClick={() => setActiveTab('checkin')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            activeTab === 'checkin'
              ? 'bg-[#173B27] text-white shadow-sm'
              : 'text-stone-600 hover:text-[#173B27]'
          }`}
        >
          Check-in Arrival Scanner
        </button>
        <button
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            activeTab === 'bookings'
              ? 'bg-[#173B27] text-white shadow-sm'
              : 'text-stone-600 hover:text-[#173B27]'
          }`}
        >
          Bookings & Holds ({ownerBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('rooms')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer ${
            activeTab === 'rooms'
              ? 'bg-[#173B27] text-white shadow-sm'
              : 'text-stone-600 hover:text-[#173B27]'
          }`}
        >
          Room Inventory & 360 Tours
        </button>
      </div>

      {/* TAB 1: CHECK-IN VERIFICATION (Requirement 10) */}
      {activeTab === 'checkin' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6">
          <div className="max-w-md mx-auto text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-[#B8863B]/15 text-[#8A6124] flex items-center justify-center mx-auto">
              <KeyRound className="w-6 h-6" />
            </div>
            <h2 className="text-xl font-bold text-stone-900">
              Verify Guest Booking Code
            </h2>
            <p className="text-xs text-stone-600">
              When a guest arrives at reception, ask for their Palmnests booking code (e.g. <b>PLM-LAF-7741</b>) to verify reservation, confirm arrival, and collect any remaining balance.
            </p>

            <form onSubmit={handleVerifyCodeSubmit} className="pt-4 space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={inputCode}
                  onChange={(e) => setInputCode(e.target.value.toUpperCase())}
                  placeholder="Enter code e.g. PLM-LAF-7741"
                  className="w-full text-center text-lg font-mono font-bold tracking-wider px-4 py-3 rounded-2xl border-2 border-stone-300 focus:border-[#173B27] outline-none uppercase"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-2xl bg-[#173B27] hover:bg-[#1f4e34] text-stone-50 font-bold text-xs shadow-md transition-all cursor-pointer"
              >
                Verify Code & Check-in Guest
              </button>
            </form>
          </div>

          {/* Verification Result Card */}
          {verificationResult && (
            <div
              className={`max-w-md mx-auto p-4 rounded-2xl border text-xs animate-in fade-in ${
                verificationResult.success
                  ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                  : 'bg-rose-50 border-rose-300 text-rose-950'
              }`}
            >
              <div className="flex items-center gap-2 mb-2 font-bold text-sm">
                {verificationResult.success ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-600" />
                )}
                <span>{verificationResult.message}</span>
              </div>

              {verificationResult.booking && (
                <div className="bg-white p-3 rounded-xl border border-stone-200 space-y-1.5 text-stone-700 mt-2">
                  <div className="flex justify-between font-bold text-stone-900">
                    <span>Guest: {verificationResult.booking.userName}</span>
                    <span>{verificationResult.booking.bookingCode}</span>
                  </div>
                  <p>Room: {verificationResult.booking.roomName}</p>
                  <p>Check-in: {verificationResult.booking.checkInDate} to {verificationResult.booking.checkOutDate}</p>
                  <div className="border-t border-stone-200 pt-1.5 flex justify-between font-bold text-emerald-900">
                    <span>Status: Checked In</span>
                    <span>Paid: {formatNaira(verificationResult.booking.amountPaid)}</span>
                  </div>
                  {verificationResult.booking.balanceDueAtHotel > 0 && (
                    <p className="text-amber-800 font-bold bg-amber-50 p-1 rounded">
                      Collect Balance at Front Desk: {formatNaira(verificationResult.booking.balanceDueAtHotel)}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: BOOKINGS LIST */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-bold text-base text-stone-900">All Reservations</h2>
            <span className="text-xs text-stone-500 font-medium">
              Real-time synchronization
            </span>
          </div>

          <div className="space-y-3">
            {ownerBookings.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-2xl bg-stone-50 border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono font-bold text-stone-900 bg-white px-2 py-0.5 rounded border border-stone-300">
                      {b.bookingCode}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        b.status === 'confirmed_paid'
                          ? 'bg-emerald-100 text-emerald-800'
                          : b.status === 'hold_active'
                          ? 'bg-amber-100 text-amber-800'
                          : b.status === 'checked_in'
                          ? 'bg-sky-100 text-sky-800'
                          : 'bg-stone-200 text-stone-700'
                      }`}
                    >
                      {b.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>
                  <p className="font-bold text-stone-900">{b.userName} • {b.userPhone}</p>
                  <p className="text-stone-600">
                    {b.roomName} • {b.checkInDate} to {b.checkOutDate} ({b.nights} nights)
                  </p>
                </div>

                <div className="flex items-center justify-between sm:flex-col sm:items-end gap-1 border-t sm:border-t-0 pt-2 sm:pt-0">
                  <span className="font-mono font-bold text-sm text-stone-900">
                    {formatNaira(b.totalAmount)}
                  </span>
                  {b.status === 'hold_active' && (
                    <span className="text-[10px] text-amber-700 font-semibold bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                      1-Hr Hold Expiring Soon
                    </span>
                  )}
                  {b.balanceDueAtHotel > 0 && (
                    <span className="text-[10px] text-stone-600">
                      Collect {formatNaira(b.balanceDueAtHotel)} on arrival
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: ROOM INVENTORY & BLOCK DATES */}
      {activeTab === 'rooms' && (
        <div className="space-y-4">
          {hotels.map((hotel) => (
            <div key={hotel.id} className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm">
              <div className="flex items-center justify-between mb-4 border-b border-stone-100 pb-3">
                <div>
                  <h3 className="font-bold text-base text-stone-900">{hotel.name}</h3>
                  <p className="text-xs text-stone-500">{hotel.area}, Lafia</p>
                </div>
                <button
                  onClick={() => {
                    setTargetHotelId(hotel.id);
                    setShowAddRoomModal(true);
                  }}
                  className="flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-emerald-950"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Room Type</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {hotel.rooms.map((room) => (
                  <div
                    key={room.id}
                    className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2 text-xs"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="font-bold text-sm text-stone-900">{room.name}</span>
                        <p className="text-stone-600">{room.bedSize} • {room.maxGuests} Guests</p>
                      </div>
                      <span className="font-mono font-bold text-sm text-emerald-900">
                        {formatNaira(room.pricePerNight)}/nt
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-[11px] text-stone-500">
                      <Eye className="w-3.5 h-3.5 text-emerald-700" />
                      <span>360° Panorama Configured</span>
                      <span>•</span>
                      <span>{room.totalInventory} Units</span>
                    </div>

                    <div className="pt-2 border-t border-stone-200 flex justify-between items-center">
                      <span className="text-[11px] text-stone-600 font-medium">
                        Block unavailable date:
                      </span>
                      <input
                        type="date"
                        className="px-2 py-1 rounded-lg border border-stone-300 text-xs bg-white"
                        onChange={(e) => {
                          if (e.target.value) {
                            onBlockRoomDate(hotel.id, room.id, e.target.value);
                            alert(`Date ${e.target.value} blocked for ${room.name}`);
                          }
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Room Modal */}
      {showAddRoomModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-bold text-stone-900">Add New Room Type</h3>
              <button onClick={() => setShowAddRoomModal(false)}>✕</button>
            </div>

            <form onSubmit={handleCreateRoom} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Target Hotel</label>
                <select
                  value={targetHotelId}
                  onChange={(e) => setTargetHotelId(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300 font-semibold"
                >
                  {hotels.map((h) => (
                    <option key={h.id} value={h.id}>
                      {h.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">Room Name</label>
                <input
                  type="text"
                  value={newRoomName}
                  onChange={(e) => setNewRoomName(e.target.value)}
                  placeholder="e.g. VIP Governor Suite"
                  className="w-full p-2.5 rounded-xl border border-stone-300"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Price / Night (₦)</label>
                  <input
                    type="number"
                    value={newRoomPrice}
                    onChange={(e) => setNewRoomPrice(Number(e.target.value))}
                    className="w-full p-2.5 rounded-xl border border-stone-300"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Bed Configuration</label>
                  <input
                    type="text"
                    value={newRoomBed}
                    onChange={(e) => setNewRoomBed(e.target.value)}
                    className="w-full p-2.5 rounded-xl border border-stone-300"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Appliances (Comma-separated)
                </label>
                <input
                  type="text"
                  value={newRoomAppliances}
                  onChange={(e) => setNewRoomAppliances(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-stone-300"
                  required
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddRoomModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-bold"
                >
                  Save Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
