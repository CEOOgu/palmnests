import React, { useMemo, useState } from 'react';
import { usePalmnests } from '../store/PalmnestsStore';
import { ExpenseCategory, Room } from '../types';
import {
  AnalyticsTimeframe,
  calculateHotelAnalytics,
  filterByHotelTenant,
  formatNaira,
  getRoomAvailableUnits,
} from '../utils/bookingRules';
import {
  BarChart3,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  Code2,
  Copy,
  Download,
  ExternalLink,
  EyeOff,
  Flame,
  Globe,
  Lock,
  Plus,
  Receipt,
  ShieldCheck,
  Smartphone,
  Trash2,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';

export const OwnerDashboard: React.FC = () => {
  const {
    currentUser,
    hotels,
    bookings,
    expenses,
    receptionists,
    addHotelExpense,
    deleteHotelExpense,
    addReceptionist,
    updateReceptionistStatus,
    removeReceptionist,
    blockRoomDate,
    addRoom,
  } = usePalmnests();

  // Strict multi-tenant resolution by hotel_id
  const ownerHotels = useMemo(() => {
    if (currentUser.hotel_id) {
      return hotels.filter((h) => h.hotel_id === currentUser.hotel_id);
    }
    const owned = hotels.filter((h) => h.ownerId === currentUser.id);
    return owned.length > 0 ? owned : hotels.slice(0, 1);
  }, [hotels, currentUser]);

  const [selectedHotelId, setSelectedHotelId] = useState<string>(ownerHotels[0]?.hotel_id || '');
  const activeHotel =
    ownerHotels.find((h) => h.hotel_id === selectedHotelId) || ownerHotels[0] || hotels[0];

  const [activeTab, setActiveTab] = useState<
    'analytics' | 'expenses' | 'receptionists' | 'rooms' | 'whitelabel'
  >('analytics');

  // Analytics Filters
  const currentYear = new Date().getFullYear();
  const archiveYears = [currentYear, currentYear - 1, currentYear - 2, currentYear - 3, currentYear - 4];
  const [timeframe, setTimeframe] = useState<AnalyticsTimeframe>('yearly');
  const [selectedYear, setSelectedYear] = useState<number | 'all'>('all');

  // Expense Form
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('diesel');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expDate, setExpDate] = useState(new Date().toISOString().split('T')[0]);

  // Receptionist Form
  const [recName, setRecName] = useState('');
  const [recEmail, setRecEmail] = useState('');
  const [recPhone, setRecPhone] = useState('');

  // Add Room Form
  const [showAddRoom, setShowAddRoom] = useState(false);
  const [newRoomName, setNewRoomName] = useState('');
  const [newRoomPrice, setNewRoomPrice] = useState('35000');
  const [newRoomSqm, setNewRoomSqm] = useState('36');
  const [newRoomBed, setNewRoomBed] = useState('King Size Bed');
  const [newRoomInventory, setNewRoomInventory] = useState('4');
  const [newRoomGadgets, setNewRoomGadgets] = useState(
    'LG Dual Inverter AC, Hisense 55" 4K Smart TV, Thermocool Mini-Bar'
  );

  // Copy states
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [copiedIframe, setCopiedIframe] = useState(false);

  if (!activeHotel) {
    return (
      <div className="max-w-4xl mx-auto bg-white rounded-3xl p-10 text-center border border-stone-200">
        <Building2 className="w-10 h-10 mx-auto text-stone-300 mb-2" />
        <p className="font-bold text-stone-800">No Hotel Assigned to This Account</p>
      </div>
    );
  }

  // Strictly tenant-isolated records for activeHotel.hotel_id
  const hotelBookings = filterByHotelTenant(bookings, activeHotel.hotel_id);
  const hotelExpenses = filterByHotelTenant(expenses, activeHotel.hotel_id);
  const hotelReceptionists = filterByHotelTenant(receptionists, activeHotel.hotel_id);

  const analytics = calculateHotelAnalytics(
    hotelBookings,
    hotelExpenses,
    activeHotel.hotel_id,
    timeframe,
    new Date().toISOString().split('T')[0],
    selectedYear === 'all' ? undefined : selectedYear
  );

  const appSharePct =
    analytics.grossEarnings > 0
      ? Math.round((analytics.appRevenue / analytics.grossEarnings) * 100)
      : 0;
  const walkInSharePct = analytics.grossEarnings > 0 ? 100 - appSharePct : 0;

  const whiteLabelUrl = `https://${activeHotel.whiteLabelSlug}.palmnests.com`;
  const iframeSnippet = `<iframe src="${whiteLabelUrl}/embed/3d-tour/${activeHotel.rooms[0]?.id || 'suite'}" width="100%" height="520" style="border:0;border-radius:16px;" allow="fullscreen; xr-spatial-tracking" loading="lazy" title="${activeHotel.name} 3D Virtual Tour"></iframe>`;

  const handleExportCsv = () => {
    const header = [
      'Type',
      'Date',
      'Reference',
      'Channel/Category',
      'Guest/Description',
      'Status',
      'Amount (NGN)',
    ];
    const bookingRows = hotelBookings.map((b) => [
      'Booking',
      b.checkInDate,
      b.bookingCode,
      b.source === 'walk_in' ? 'Walk-In' : 'Palmnests App',
      `"${b.userName} - ${b.roomName}"`,
      b.status,
      String(b.totalAmount),
    ]);
    const expenseRows = hotelExpenses.map((e) => [
      'Expense',
      e.date,
      e.id,
      e.category,
      `"${e.description}"`,
      'recorded',
      `-${e.amount}`,
    ]);
    const csv = [header, ...bookingRows, ...expenseRows].map((r) => r.join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeHotel.whiteLabelSlug}-analytics-${timeframe}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleLogExpense = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Number(expAmount);
    if (!expDesc.trim() || isNaN(numeric) || numeric <= 0) return;
    addHotelExpense({
      hotel_id: activeHotel.hotel_id,
      tenant_id: activeHotel.tenant_id,
      category: expCategory,
      description: expDesc.trim(),
      amount: numeric,
      date: expDate,
      loggedBy: currentUser.name,
    });
    setExpDesc('');
    setExpAmount('');
  };

  const handleAddReceptionist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recName.trim() || !recEmail.trim()) return;
    addReceptionist(
      activeHotel.hotel_id,
      activeHotel.tenant_id,
      recName.trim(),
      recEmail.trim(),
      recPhone.trim() || '+234 800 000 0000'
    );
    setRecName('');
    setRecEmail('');
    setRecPhone('');
  };

  const handleCreateRoom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return;
    const roomPayload: Omit<Room, 'id' | 'hotel_id' | 'tenant_id'> = {
      hotelId: activeHotel.id,
      name: newRoomName.trim(),
      type: 'deluxe',
      pricePerNight: Number(newRoomPrice) || 35000,
      bedSize: newRoomBed || 'King Size Bed',
      sizeSqm: Number(newRoomSqm) || 36,
      maxGuests: 2,
      appliances: ['Inverter AC', 'Smart TV', 'Mini-Fridge', 'Electric Kettle'],
      gadgetBrands: newRoomGadgets
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      amenities: ['24/7 Power', 'High-Speed Wi-Fi', 'Hot Water'],
      photos: [
        'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&w=900&q=80',
      ],
      panorama360: {
        imageUrl:
          'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1800&q=85',
        caption: `${newRoomName.trim()} — 360° Interactive Suite View`,
      },
      areas3D: [
        {
          id: 'main',
          label: 'Master Bedroom',
          doorButtonLabel: 'Return → Bedroom',
          imageUrl:
            'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1800&q=85',
          caption: `${newRoomName.trim()} — Master Suite`,
        },
        {
          id: 'bath',
          label: 'En-Suite Bathroom',
          doorButtonLabel: 'Open Door → Bathroom',
          imageUrl:
            'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=1600&q=85',
          caption: 'Walk-in rain shower & marble vanity',
        },
      ],
      totalInventory: Math.max(1, Number(newRoomInventory) || 3),
      blockedDates: [],
    };
    addRoom(activeHotel.id, roomPayload);
    setNewRoomName('');
    setShowAddRoom(false);
  };

  // Next 5 calendar days
  const nextDays = Array.from({ length: 5 }, (_, idx) => {
    const d = new Date();
    d.setDate(d.getDate() + idx);
    return {
      iso: d.toISOString().split('T')[0],
      label: idx === 0 ? 'Today' : d.toLocaleDateString('en-NG', { weekday: 'short', day: 'numeric' }),
    };
  });

  const copyText = (text: string, which: 'url' | 'iframe') => {
    navigator.clipboard?.writeText(text).catch(() => {});
    if (which === 'url') {
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } else {
      setCopiedIframe(true);
      setTimeout(() => setCopiedIframe(false), 1800);
    }
  };

  return (
    <div className="max-w-6xl mx-auto pb-16 space-y-6 animate-in fade-in">
      {/* Tenant-Isolated Header */}
      <div className="bg-gradient-to-br from-[#173B27] via-[#173B27] to-[#0f291b] text-white rounded-3xl p-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-[#B8863B] text-white flex items-center gap-1">
                <Lock className="w-3 h-3" /> Tenant Isolated: {activeHotel.hotel_id}
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-white/15 text-stone-100">
                Payout: {activeHotel.payoutMode === 'paystack_subaccount' ? 'Paystack Subaccount' : 'Escrow Hold'}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black font-serif tracking-tight">
              {activeHotel.name}
            </h1>
            <p className="text-xs text-stone-200 mt-1">
              Hotel Owner Operations • Revenue Analytics, Daily Expenses, Staff &amp; 3D White-Label
            </p>
          </div>

          {ownerHotels.length > 1 && (
            <select
              value={activeHotel.hotel_id}
              onChange={(e) => setSelectedHotelId(e.target.value)}
              className="px-3.5 py-2.5 rounded-xl bg-white/15 border border-white/25 text-white text-xs font-bold outline-none"
            >
              {ownerHotels.map((h) => (
                <option key={h.hotel_id} value={h.hotel_id} className="text-stone-900">
                  {h.name}
                </option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {[
          { id: 'analytics', label: 'Analytics & Earnings', icon: BarChart3 },
          { id: 'expenses', label: 'Daily Expenses & Profit', icon: Wallet },
          { id: 'receptionists', label: 'Receptionists', icon: UserCheck },
          { id: 'rooms', label: 'Rooms & Calendar', icon: Calendar },
          { id: 'whitelabel', label: 'White-Label & 3D Embed', icon: Code2 },
        ].map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as typeof activeTab)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center gap-2 whitespace-nowrap transition-all cursor-pointer border ${
                active
                  ? 'bg-[#173B27] text-white border-[#173B27] shadow-sm'
                  : 'bg-white text-stone-700 border-stone-200 hover:border-[#B8863B]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ANALYTICS & EARNINGS */}
      {activeTab === 'analytics' && (
        <div className="space-y-5">
          {/* Controls Bar: Daily / Weekly / Monthly / Yearly + 5-Year Archive + CSV */}
          <div className="bg-white rounded-3xl p-4 border border-stone-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 bg-[#F9F7F1] p-1 rounded-2xl border border-stone-200 overflow-x-auto">
              {(['daily', 'weekly', 'monthly', 'yearly'] as AnalyticsTimeframe[]).map((tf) => (
                <button
                  key={tf}
                  onClick={() => setTimeframe(tf)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-extrabold capitalize transition-all cursor-pointer ${
                    timeframe === tf ? 'bg-[#173B27] text-white shadow-xs' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  {tf}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <select
                aria-label="5-Year Archive Filter"
                value={selectedYear}
                onChange={(e) =>
                  setSelectedYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
                }
                className="px-3 py-2 rounded-xl border border-stone-300 bg-[#F9F7F1] text-xs font-bold text-stone-800 outline-none"
              >
                <option value="all">5-Year Archive (All)</option>
                {archiveYears.map((yr) => (
                  <option key={yr} value={yr}>
                    Year {yr}
                  </option>
                ))}
              </select>

              <button
                onClick={handleExportCsv}
                className="px-3.5 py-2 rounded-xl bg-[#B8863B] hover:bg-[#9f7230] text-white font-extrabold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Gross Earnings
              </span>
              <p className="text-2xl font-black font-mono text-[#173B27] mt-1">
                {formatNaira(analytics.grossEarnings)}
              </p>
              <span className="text-[11px] text-stone-500 mt-1 block">
                {analytics.totalRoomsBooked} rooms booked ({timeframe})
              </span>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Hotel Expenses
              </span>
              <p className="text-2xl font-black font-mono text-rose-700 mt-1">
                {formatNaira(analytics.totalExpenses)}
              </p>
              <span className="text-[11px] text-stone-500 mt-1 block">
                Diesel, laundry, utilities &amp; maintenance
              </span>
            </div>

            <div className="bg-gradient-to-br from-[#173B27] to-[#112c1d] text-white rounded-3xl p-5 shadow-md">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#E3BA73] flex items-center gap-1">
                <TrendingUp className="w-3.5 h-3.5" /> Net Profit
              </span>
              <p className="text-2xl font-black font-mono mt-1">
                {formatNaira(analytics.netProfit)}
              </p>
              <span className="text-[11px] text-stone-300 mt-1 block">
                Gross Earnings minus Logged Charges
              </span>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Rooms Booked Split
              </span>
              <p className="text-xl font-black font-mono text-stone-900 mt-1 whitespace-nowrap">
                {analytics.appBookingsCount} App · {analytics.walkInBookingsCount} Walk-In
              </p>
              <span className="text-[11px] text-stone-500 mt-1 block">
                Real-time front desk &amp; mobile sync
              </span>
            </div>
          </div>

          {/* App Bookings vs Walk-In Bookings Breakdown */}
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="font-bold text-base font-serif text-stone-900">
                  Palmnests App vs. In-Hotel (Walk-In) Bookings
                </h2>
                <p className="text-xs text-stone-500">
                  Every online reservation and front-desk walk-in automatically tracked per channel
                </p>
              </div>
              <span className="text-[11px] font-extrabold text-[#173B27] bg-[#F9F7F1] px-3 py-1 rounded-full border border-stone-200">
                {appSharePct}% App • {walkInSharePct}% Walk-In
              </span>
            </div>

            {/* Dual Progress Bar */}
            <div className="w-full h-3.5 rounded-full bg-stone-100 overflow-hidden flex">
              <div
                style={{ width: `${appSharePct}%` }}
                className="bg-[#173B27] h-full transition-all"
              />
              <div
                style={{ width: `${walkInSharePct}%` }}
                className="bg-[#B8863B] h-full transition-all"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="p-4 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#173B27] text-white flex items-center justify-center">
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-stone-900">Palmnests App Bookings</p>
                    <p className="text-[11px] text-stone-500">
                      {analytics.appBookingsCount} reservations via consumer app
                    </p>
                  </div>
                </div>
                <span className="font-mono font-black text-base text-[#173B27]">
                  {formatNaira(analytics.appRevenue)}
                </span>
              </div>

              <div className="p-4 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#B8863B] text-white flex items-center justify-center">
                    <Users className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-stone-900">In-Hotel (Walk-In) Bookings</p>
                    <p className="text-[11px] text-stone-500">
                      {analytics.walkInBookingsCount} reservations created at Front Desk
                    </p>
                  </div>
                </div>
                <span className="font-mono font-black text-base text-[#B8863B]">
                  {formatNaira(analytics.walkInRevenue)}
                </span>
              </div>
            </div>

            {/* Tenant Bookings Ledger */}
            <div className="pt-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-stone-500 mb-2.5">
                Property Reservations ({hotelBookings.length})
              </h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-stone-200 text-stone-500 text-[11px] uppercase">
                      <th className="py-2 pr-3">Code</th>
                      <th className="py-2 pr-3">Guest &amp; Room</th>
                      <th className="py-2 pr-3">Channel</th>
                      <th className="py-2 pr-3">Check-In</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {hotelBookings.map((b) => (
                      <tr key={b.id} className="hover:bg-[#F9F7F1]/70">
                        <td className="py-2.5 pr-3 font-mono font-black text-[#173B27]">
                          {b.bookingCode}
                        </td>
                        <td className="py-2.5 pr-3">
                          <div className="font-bold text-stone-900">{b.userName}</div>
                          <div className="text-[11px] text-stone-500">{b.roomName}</div>
                        </td>
                        <td className="py-2.5 pr-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              b.source === 'walk_in'
                                ? 'bg-[#B8863B]/15 text-[#8f6526]'
                                : 'bg-[#173B27]/10 text-[#173B27]'
                            }`}
                          >
                            {b.source === 'walk_in' ? 'Walk-In' : 'Palmnests App'}
                          </span>
                        </td>
                        <td className="py-2.5 pr-3 text-stone-600">{b.checkInDate}</td>
                        <td className="py-2.5 pr-3">
                          <span className="capitalize font-semibold text-stone-700">
                            {b.qrUsed ? 'Checked In' : b.status.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-2.5 text-right font-mono font-bold text-stone-900">
                          {formatNaira(b.totalAmount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: DAILY CHARGES / HOTEL EXPENSES */}
      {activeTab === 'expenses' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Log Expense Form */}
          <form
            onSubmit={handleLogExpense}
            className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-3.5 text-xs h-fit"
          >
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-[#B8863B]" />
              <h2 className="font-bold text-sm font-serif text-stone-900">
                Log Daily Hotel Charge
              </h2>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Expense Category</label>
              <select
                value={expCategory}
                onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 bg-[#F9F7F1] font-semibold outline-none"
              >
                <option value="diesel">Generator Diesel &amp; Fuel</option>
                <option value="laundry">Laundry &amp; Housekeeping</option>
                <option value="maintenance">Maintenance &amp; Repairs</option>
                <option value="utilities">Power / Water Utilities</option>
                <option value="supplies">Room Amenities &amp; Supplies</option>
                <option value="other">Other Daily Charge</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Description</label>
              <input
                type="text"
                value={expDesc}
                onChange={(e) => setExpDesc(e.target.value)}
                placeholder="e.g. 50L Diesel refill for 100kVA generator"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block font-bold text-stone-700 mb-1">Amount (₦)</label>
                <input
                  type="number"
                  min={100}
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  placeholder="45000"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 outline-none focus:border-[#173B27] font-mono"
                  required
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Date</label>
                <input
                  type="date"
                  value={expDate}
                  onChange={(e) => setExpDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Record Expense</span>
            </button>
          </form>

          {/* Expense Ledger + Net Profit Summary */}
          <div className="lg:col-span-2 space-y-4">
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="bg-white rounded-2xl p-4 border border-stone-200">
                <span className="text-stone-500 font-bold text-[10px] uppercase">Gross Revenue</span>
                <p className="font-mono font-black text-base text-[#173B27] mt-0.5">
                  {formatNaira(analytics.grossEarnings)}
                </p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-stone-200">
                <span className="text-stone-500 font-bold text-[10px] uppercase">Total Expenses</span>
                <p className="font-mono font-black text-base text-rose-700 mt-0.5">
                  {formatNaira(analytics.totalExpenses)}
                </p>
              </div>
              <div className="bg-[#173B27] text-white rounded-2xl p-4">
                <span className="text-[#E3BA73] font-bold text-[10px] uppercase">Net Profit</span>
                <p className="font-mono font-black text-base mt-0.5">
                  {formatNaira(analytics.netProfit)}
                </p>
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-3">
              <h3 className="font-bold text-sm font-serif text-stone-900 flex items-center gap-2">
                <Receipt className="w-4 h-4 text-[#173B27]" />
                <span>Recorded Daily Charges ({hotelExpenses.length})</span>
              </h3>
              {hotelExpenses.length === 0 ? (
                <p className="text-xs text-stone-500 py-6 text-center">
                  No expenses logged for this property yet.
                </p>
              ) : (
                <div className="space-y-2">
                  {hotelExpenses.map((exp) => (
                    <div
                      key={exp.id}
                      className="p-3.5 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="uppercase text-[10px] font-extrabold px-2 py-0.5 rounded bg-white border border-stone-200 text-[#173B27]">
                            {exp.category}
                          </span>
                          <span className="text-[11px] text-stone-500">{exp.date}</span>
                        </div>
                        <p className="font-bold text-stone-900 mt-1">{exp.description}</p>
                        <p className="text-[10px] text-stone-500">Logged by {exp.loggedBy}</p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="font-mono font-black text-rose-700 text-sm">
                          -{formatNaira(exp.amount)}
                        </span>
                        <button
                          onClick={() => deleteHotelExpense(exp.id)}
                          aria-label="Delete expense"
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: RECEPTIONIST MANAGEMENT */}
      {activeTab === 'receptionists' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <form
            onSubmit={handleAddReceptionist}
            className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-3.5 text-xs h-fit"
          >
            <div className="flex items-center gap-2">
              <UserPlus className="w-4 h-4 text-[#173B27]" />
              <h2 className="font-bold text-sm font-serif text-stone-900">
                Add Front Desk Receptionist
              </h2>
            </div>

            <div className="p-3 rounded-2xl bg-amber-50 border border-amber-200 text-[11px] text-amber-950 flex items-start gap-2">
              <EyeOff className="w-4 h-4 text-[#B8863B] shrink-0 mt-0.5" />
              <span>
                Receptionist accounts can only access <b>/desk</b> (Calendar, Walk-In Generator &amp; QR Check-In). Hotel earnings &amp; profit pages are strictly hidden.
              </span>
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Full Name</label>
              <input
                type="text"
                value={recName}
                onChange={(e) => setRecName(e.target.value)}
                placeholder="e.g. Maryam Suleiman"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Work Email</label>
              <input
                type="email"
                value={recEmail}
                onChange={(e) => setRecEmail(e.target.value)}
                placeholder="maryam@hotel.ng"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-stone-700 mb-1">Phone Number</label>
              <input
                type="tel"
                value={recPhone}
                onChange={(e) => setRecPhone(e.target.value)}
                placeholder="+234 803 000 1234"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>Approve &amp; Add Receptionist</span>
            </button>
          </form>

          <div className="lg:col-span-2 bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-3">
            <h3 className="font-bold text-sm font-serif text-stone-900">
              Property Front Desk Team ({hotelReceptionists.length})
            </h3>

            {hotelReceptionists.length === 0 ? (
              <p className="text-xs text-stone-500 py-8 text-center">
                No receptionists added for this property yet.
              </p>
            ) : (
              <div className="space-y-3">
                {hotelReceptionists.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-sm text-stone-900">{rec.name}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            rec.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : rec.status === 'pending'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {rec.status}
                        </span>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-stone-200 text-stone-700 flex items-center gap-1">
                          <EyeOff className="w-3 h-3" /> Earnings Hidden
                        </span>
                      </div>
                      <p className="text-stone-600 mt-0.5">
                        {rec.email} • {rec.phone}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {rec.status !== 'approved' ? (
                        <button
                          onClick={() => updateReceptionistStatus(rec.id, 'approved')}
                          className="px-3 py-1.5 rounded-xl bg-[#173B27] text-white font-bold text-[11px] cursor-pointer"
                        >
                          Approve
                        </button>
                      ) : (
                        <button
                          onClick={() => updateReceptionistStatus(rec.id, 'revoked')}
                          className="px-3 py-1.5 rounded-xl bg-amber-100 text-amber-900 font-bold text-[11px] cursor-pointer"
                        >
                          Suspend
                        </button>
                      )}
                      <button
                        onClick={() => removeReceptionist(rec.id)}
                        className="p-2 rounded-xl border border-rose-200 text-rose-700 hover:bg-rose-50 cursor-pointer"
                        aria-label="Remove receptionist"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: ROOMS & SHARED CALENDAR */}
      {activeTab === 'rooms' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-bold text-base font-serif text-stone-900">
                Rooms &amp; Live Inventory Calendar
              </h2>
              <p className="text-xs text-stone-500">
                Synced live with Consumer App bookings &amp; Receptionist Walk-Ins
              </p>
            </div>
            <button
              onClick={() => setShowAddRoom(!showAddRoom)}
              className="px-4 py-2.5 rounded-xl bg-[#173B27] text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Room Type</span>
            </button>
          </div>

          {showAddRoom && (
            <form
              onSubmit={handleCreateRoom}
              className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs"
            >
              <input
                type="text"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                placeholder="Room Name (e.g. Executive King Suite)"
                className="px-3 py-2.5 rounded-xl border border-stone-300 outline-none"
                required
              />
              <input
                type="number"
                value={newRoomPrice}
                onChange={(e) => setNewRoomPrice(e.target.value)}
                placeholder="Price per night (NGN)"
                className="px-3 py-2.5 rounded-xl border border-stone-300 outline-none font-mono"
                required
              />
              <input
                type="number"
                value={newRoomSqm}
                onChange={(e) => setNewRoomSqm(e.target.value)}
                placeholder="Room Size (sqm)"
                className="px-3 py-2.5 rounded-xl border border-stone-300 outline-none font-mono"
                required
              />
              <input
                type="text"
                value={newRoomBed}
                onChange={(e) => setNewRoomBed(e.target.value)}
                placeholder="Bed Size"
                className="px-3 py-2.5 rounded-xl border border-stone-300 outline-none"
              />
              <input
                type="number"
                value={newRoomInventory}
                onChange={(e) => setNewRoomInventory(e.target.value)}
                placeholder="Total Units"
                className="px-3 py-2.5 rounded-xl border border-stone-300 outline-none font-mono"
              />
              <input
                type="text"
                value={newRoomGadgets}
                onChange={(e) => setNewRoomGadgets(e.target.value)}
                placeholder="Verified Equipment & Gadget Brands (comma-separated)"
                className="px-3 py-2.5 rounded-xl border border-stone-300 outline-none"
              />
              <div className="sm:col-span-3 flex justify-end">
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#B8863B] text-white font-extrabold text-xs cursor-pointer"
                >
                  Save Room Type
                </button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {activeHotel.rooms.map((room) => (
              <div
                key={room.id}
                className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-3 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-base font-serif text-stone-900">{room.name}</h3>
                    <p className="text-stone-500">
                      {room.sizeSqm} sqm • {room.bedSize} • {room.totalInventory} total units •{' '}
                      <span className="font-mono font-bold text-[#173B27]">
                        {formatNaira(room.pricePerNight)}/night
                      </span>
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-[#173B27] bg-emerald-50 px-3 py-1 rounded-full border border-emerald-200 w-fit">
                    3D Tour Active ({room.areas3D.length} zones)
                  </span>
                </div>

                <div className="grid grid-cols-5 gap-2">
                  {nextDays.map((day) => {
                    const isBlocked = room.blockedDates.includes(day.iso);
                    const avail = getRoomAvailableUnits(room, hotelBookings, day.iso);
                    return (
                      <button
                        key={day.iso}
                        onClick={() => blockRoomDate(activeHotel.id, room.id, day.iso)}
                        className={`p-2.5 rounded-2xl border text-center transition-all cursor-pointer ${
                          isBlocked
                            ? 'bg-rose-50 border-rose-300 text-rose-800'
                            : avail === 0
                            ? 'bg-amber-50 border-amber-300 text-amber-900'
                            : 'bg-[#F9F7F1] border-stone-200 text-stone-800 hover:border-[#173B27]'
                        }`}
                      >
                        <div className="text-[10px] font-bold">{day.label}</div>
                        <div className="font-mono font-black text-xs mt-0.5">
                          {isBlocked ? 'Blocked' : `${avail}/${room.totalInventory}`}
                        </div>
                        <div className="text-[9px] text-stone-500 mt-0.5">
                          {isBlocked ? 'Tap to open' : 'Tap to block'}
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

      {/* TAB 5: WHITE-LABEL & 3D SOFTWARE EMBED */}
      {activeTab === 'whitelabel' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-[#173B27]" />
              <h2 className="font-bold text-base font-serif text-stone-900">
                Standalone Hotel White-Label Portal
              </h2>
            </div>
            <p className="text-xs text-stone-600 leading-relaxed">
              Share your dedicated direct-booking website link on Instagram, WhatsApp Business, and Google Maps. All direct reservations sync straight to your Front Desk calendar.
            </p>

            <div className="p-3.5 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-[#173B27] truncate">
                {whiteLabelUrl}
              </span>
              <button
                onClick={() => copyText(whiteLabelUrl, 'url')}
                className="px-3 py-1.5 rounded-xl bg-[#173B27] text-white font-bold text-xs flex items-center gap-1 shrink-0 cursor-pointer"
              >
                {copiedUrl ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedUrl ? 'Copied' : 'Copy URL'}</span>
              </button>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1">
              <div className="flex items-center gap-1.5 font-extrabold">
                <ShieldCheck className="w-4 h-4 text-[#173B27]" />
                <span>White-Label Features Included</span>
              </div>
              <p className="text-[11px]">
                Custom brand subdomain, Paystack direct checkout, interactive 360°/3D room walkthroughs, and instant One-Time QR check-in codes.
              </p>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-[#B8863B]" />
                <h2 className="font-bold text-base font-serif text-stone-900">
                  Embeddable 3D Virtual Tour Snippet
                </h2>
              </div>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#B8863B]/15 text-[#8f6526]">
                HTML / WordPress / Wix
              </span>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Paste this lightweight iframe onto your existing hotel website to let guests tour your suites with interactive door transitions and zoom controls.
            </p>

            <pre className="p-4 rounded-2xl bg-stone-900 text-emerald-300 font-mono text-[11px] overflow-x-auto leading-relaxed">
              {iframeSnippet}
            </pre>

            <div className="flex items-center justify-between gap-2">
              <button
                onClick={() => copyText(iframeSnippet, 'iframe')}
                className="px-4 py-2.5 rounded-xl bg-[#B8863B] hover:bg-[#9f7230] text-white font-extrabold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                {copiedIframe ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedIframe ? 'Embed Snippet Copied!' : 'Copy 3D Embed Code'}</span>
              </button>
              <span className="text-[11px] text-stone-500 flex items-center gap-1">
                <ExternalLink className="w-3.5 h-3.5" /> Lazy-loaded &amp; mobile ready
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
