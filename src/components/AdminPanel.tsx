import React, { useState } from 'react';
import { usePalmnests } from '../store/PalmnestsStore';
import {
  ConciergeOrderStatus,
  LocationArea,
  PayoutMode,
  StaffPermission,
} from '../types';
import { calculateCommission, formatNaira } from '../utils/bookingRules';
import {
  ShieldAlert,
  Crown,
  Sliders,
  Building,
  ShoppingBag,
  Users,
  Megaphone,
  DollarSign,
  Eye,
  Check,
  Trash2,
  Plus,
  Send,
  Globe,
  ToggleLeft,
  ToggleRight,
  Ban,
  CheckCircle2,
  Layers,
  Home,
  Utensils,
  Store,
  Box,
} from 'lucide-react';

const ALL_PERMISSIONS: { key: StaffPermission; label: string }[] = [
  { key: 'manage_concierge_orders', label: 'Manage Concierge Orders' },
  { key: 'upload_3d_media', label: 'Upload & Edit 3D Media' },
  { key: 'approve_listings', label: 'Approve Listings' },
  { key: 'manage_adverts', label: 'Manage Sponsored Adverts' },
  { key: 'view_commissions', label: 'View Commissions' },
];

const ORDER_STATUSES: ConciergeOrderStatus[] = [
  'Pending',
  'Purchasing',
  'Out for Delivery',
  'Delivered',
];

export const AdminPanel: React.FC = () => {
  const store = usePalmnests();
  const [activeTab, setActiveTab] = useState<
    'overview' | 'cms' | 'listings' | 'concierge' | 'staff' | 'ads' | 'bookings'
  >('overview');

  // Listings sub-filter
  const [listingType, setListingType] = useState<'hotels' | 'media3d' | 'restaurants' | 'malls' | 'apartments'>('hotels');

  // New Hotel quick form
  const [newHotelName, setNewHotelName] = useState('');
  const [newHotelArea, setNewHotelArea] = useState<LocationArea>('GRA');
  const [newHotelPrice, setNewHotelPrice] = useState(25000);

  // 3D Room Media editor selection
  const [mediaHotelId, setMediaHotelId] = useState(store.hotels[0]?.id || '');
  const selectedMediaHotel = store.hotels.find((h) => h.id === mediaHotelId) || store.hotels[0];
  const [mediaRoomId, setMediaRoomId] = useState(selectedMediaHotel?.rooms[0]?.id || '');
  const selectedMediaRoom =
    selectedMediaHotel?.rooms.find((r) => r.id === mediaRoomId) || selectedMediaHotel?.rooms[0];

  const [editPanoUrl, setEditPanoUrl] = useState('');
  const [editRoomSqm, setEditRoomSqm] = useState('');
  const [editGadgetsText, setEditGadgetsText] = useState('');
  const [mediaSavedToast, setMediaSavedToast] = useState('');

  // New Staff form
  const [staffName, setStaffName] = useState('');
  const [staffEmail, setStaffEmail] = useState('');
  const [staffPhone, setStaffPhone] = useState('');
  const [staffPerms, setStaffPerms] = useState<StaffPermission[]>(['manage_concierge_orders']);

  // New Sponsored Ad form
  const [adTitle, setAdTitle] = useState('');
  const [adVendor, setAdVendor] = useState('Heritage Spice Kitchen & Bush Bar');
  const [adMessage, setAdMessage] = useState('');
  const [adWindow, setAdWindow] = useState<
    'Breakfast (8:00 AM)' | 'Lunch (1:00 PM)' | 'Dinner (7:00 PM)' | 'Late Night (9:30 PM)' | 'Check-In Welcome'
  >('Dinner (7:00 PM)');

  // Metrics
  const activeBookings = store.bookings.filter(
    (b) => b.status !== 'cancelled' && b.status !== 'refunded'
  );
  const gmv = activeBookings.reduce((s, b) => s + b.totalAmount, 0);
  const totalCommission = activeBookings.reduce(
    (s, b) => s + calculateCommission(b.totalAmount, store.settings.commissionRate).commissionAmount,
    0
  );
  const pendingOrdersCount = store.conciergeOrders.filter((o) => o.status !== 'Delivered').length;
  const staffMembers = store.users.filter((u) => u.role === 'staff');

  const impersonateCandidates = store.users.filter((u) => u.role !== 'super_admin' && u.role !== 'guest');

  const routeForRole = (role: string) => {
    if (role === 'staff') return '/staff';
    if (role === 'hotel_owner') return '/owner';
    if (role === 'receptionist') return '/desk';
    if (role === 'landlord') return '/landlord';
    return '/';
  };

  const handleSaveRoom3DMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMediaHotel || !selectedMediaRoom) return;
    const nextPano = editPanoUrl.trim() || selectedMediaRoom.panorama360.imageUrl;
    const nextSqm = Number(editRoomSqm) || selectedMediaRoom.sizeSqm;
    const nextGadgets = editGadgetsText.trim()
      ? editGadgetsText.split(',').map((s) => s.trim()).filter(Boolean)
      : selectedMediaRoom.gadgetBrands;

    store.updateRoom(selectedMediaHotel.id, selectedMediaRoom.id, {
      sizeSqm: nextSqm,
      gadgetBrands: nextGadgets,
      panorama360: { ...selectedMediaRoom.panorama360, imageUrl: nextPano },
      areas3D: selectedMediaRoom.areas3D.map((a, idx) =>
        idx === 0 ? { ...a, imageUrl: nextPano } : a
      ),
    });
    setMediaSavedToast(`Updated 3D media & specs for ${selectedMediaRoom.name}`);
    setTimeout(() => setMediaSavedToast(''), 3000);
  };

  const handleAddHotelQuick = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newHotelName.trim()) return;
    const slug = newHotelName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    store.addHotel({
      name: newHotelName.trim(),
      tagline: 'Luxury verified stay with 24/7 power & 360° room tours',
      description: 'Newly added verified hospitality property managed via Palmnests HQ CMS.',
      address: `${newHotelArea} Main Avenue`,
      area: newHotelArea,
      rating: 4.8,
      reviewCount: 1,
      featuredImage:
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
      gallery: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1000&q=80',
      ],
      isSponsored: false,
      payoutMode: 'paystack_subaccount',
      whiteLabelSlug: slug,
      amenities: {
        wifi: true,
        ac: true,
        generator247: true,
        solarBackup: true,
        runningWater: true,
        parking: true,
        security247: true,
        swimmingPool: false,
        restaurant: true,
        barLounge: true,
        conferenceHall: false,
      },
      location: { lat: 8.5, lng: 8.52, landmark: `${newHotelArea} Center`, distanceFromCenterKm: 2.0 },
      contactPhone: store.settings.cms.supportPhone,
      ownerId: 'user-owner-1',
      rooms: [
        {
          id: `room-new-${Date.now()}`,
          hotelId: '',
          hotel_id: '',
          tenant_id: '',
          name: 'Signature Deluxe Room',
          type: 'deluxe',
          pricePerNight: newHotelPrice,
          bedSize: 'King Size Bed',
          sizeSqm: 36,
          maxGuests: 2,
          appliances: ['Dual Inverter AC', '50" Smart TV', 'Mini-Bar Fridge', 'Water Heater'],
          gadgetBrands: ['LG Dual Inverter AC', 'Hisense 50" 4K Smart TV', 'Thermocool Mini-Bar'],
          amenities: ['24/7 Power', 'Fiber Wi-Fi'],
          photos: [
            'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=80',
          ],
          panorama360: {
            imageUrl:
              'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1600&q=80',
            caption: '360° Signature Deluxe Room',
          },
          areas3D: [
            {
              id: 'main',
              label: 'Main Suite',
              doorButtonLabel: 'Return → Main Suite',
              imageUrl:
                'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=1600&q=80',
              caption: '36 sqm Signature Suite',
            },
            {
              id: 'bathroom',
              label: 'Bathroom',
              doorButtonLabel: 'Open Door → Bathroom',
              imageUrl:
                'https://images.unsplash.com/photo-1552321554-5fefe8c9ef14?auto=format&fit=crop&w=1600&q=80',
              caption: 'En-suite rain shower',
            },
          ],
          totalInventory: 6,
          blockedDates: [],
        },
      ],
    });
    setNewHotelName('');
  };

  return (
    <div className="max-w-6xl mx-auto pb-16 space-y-6 animate-in fade-in">
      {/* Super Admin Header Banner */}
      <div className="bg-gradient-to-br from-[#173B27] to-[#0f291b] text-white rounded-3xl p-6 shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest px-3 py-1 rounded-full bg-[#B8863B] text-white">
            <Crown className="w-3.5 h-3.5" />
            <span>Platform Owner / Super Admin CMS</span>
          </span>
          <h1 className="text-2xl sm:text-3xl font-black font-serif mt-2">
            Palmnests HQ — Edit Everything Console
          </h1>
          <p className="text-xs text-stone-200 mt-1">
            Control live CMS links, Apartments launch toggle, 3D room media, sponsored boosts, staff permissions, concierge orders &amp; role impersonation.
          </p>
        </div>

        {/* Quick Apartments Live Master Toggle right in header too */}
        <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 flex items-center justify-between gap-4 shrink-0">
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#E3BA73] block">
              Apartments Section Status
            </span>
            <span className="text-sm font-black">
              {store.settings.cms.apartmentsLive ? 'LIVE (Public Listings)' : 'COMING SOON'}
            </span>
          </div>
          <button
            type="button"
            onClick={() =>
              store.updateCMS({ apartmentsLive: !store.settings.cms.apartmentsLive })
            }
            aria-label="Toggle Apartments Live mode"
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 ${
              store.settings.cms.apartmentsLive
                ? 'bg-emerald-500 text-white shadow'
                : 'bg-[#B8863B] text-white shadow'
            }`}
          >
            {store.settings.cms.apartmentsLive ? (
              <>
                <ToggleRight className="w-4 h-4" /> Live ON
              </>
            ) : (
              <>
                <ToggleLeft className="w-4 h-4" /> Flip Live
              </>
            )}
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex gap-1.5 overflow-x-auto bg-white p-1.5 rounded-2xl border border-stone-200 shadow-xs text-xs font-bold">
        {[
          { id: 'overview', label: 'Overview & View As...', icon: Eye },
          { id: 'cms', label: 'Site & App CMS', icon: Sliders },
          { id: 'listings', label: 'Listings & 3D Media', icon: Building },
          { id: 'concierge', label: `Concierge Queue (${pendingOrdersCount})`, icon: ShoppingBag },
          { id: 'staff', label: `Staff (${staffMembers.length})`, icon: Users },
          { id: 'ads', label: `Ads & Inquiries (${store.inquiries.length})`, icon: Megaphone },
          { id: 'bookings', label: `Bookings & Users`, icon: DollarSign },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id as typeof activeTab)}
            className={`px-3.5 py-2.5 rounded-xl flex items-center gap-1.5 whitespace-nowrap transition-all cursor-pointer ${
              activeTab === id
                ? 'bg-[#173B27] text-white shadow-sm'
                : 'text-stone-600 hover:text-[#173B27] hover:bg-stone-50'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW & IMPERSONATION ("VIEW AS...") */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs">
              <span className="text-[11px] font-bold text-stone-500 uppercase">Gross Platform GMV</span>
              <p className="text-2xl font-black font-mono text-[#173B27] mt-1">{formatNaira(gmv)}</p>
              <span className="text-[11px] text-stone-500">{activeBookings.length} active bookings</span>
            </div>
            <div className="bg-white rounded-3xl p-5 border border-[#B8863B]/40 shadow-xs">
              <span className="text-[11px] font-bold text-[#8A6124] uppercase">
                Platform Commission ({Math.round(store.settings.commissionRate * 100)}%)
              </span>
              <p className="text-2xl font-black font-mono text-[#8A6124] mt-1">
                {formatNaira(totalCommission)}
              </p>
              <span className="text-[11px] text-stone-500">Auto-split enabled</span>
            </div>
            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs">
              <span className="text-[11px] font-bold text-stone-500 uppercase">Concierge Queue</span>
              <p className="text-2xl font-black font-mono text-[#173B27] mt-1">
                {store.conciergeOrders.length}
              </p>
              <span className="text-[11px] text-[#B8863B] font-bold">{pendingOrdersCount} in progress</span>
            </div>
            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs">
              <span className="text-[11px] font-bold text-stone-500 uppercase">Landlord Inquiries</span>
              <p className="text-2xl font-black font-mono text-[#173B27] mt-1">
                {store.inquiries.length}
              </p>
              <span className="text-[11px] text-stone-500">
                Apartments: {store.settings.cms.apartmentsLive ? 'LIVE' : 'Coming Soon'}
              </span>
            </div>
          </div>

          {/* VIEW ANYONE'S DASHBOARD (IMPERSONATION) */}
          <div className="bg-white rounded-3xl p-6 border border-[#B8863B]/40 shadow-sm space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="text-lg font-black font-serif text-[#173B27] flex items-center gap-2">
                  <Eye className="w-5 h-5 text-[#B8863B]" />
                  <span>View Anyone&apos;s Dashboard (Live Impersonation)</span>
                </h2>
                <p className="text-xs text-stone-600 mt-0.5">
                  Instantly inspect any Hotel Owner&apos;s, Receptionist&apos;s, Staff member&apos;s, or Landlord&apos;s exact live portal with a 1-click return banner.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {impersonateCandidates.map((u) => {
                const targetRoute = routeForRole(u.role);
                const hotelName = u.hotel_id
                  ? store.hotels.find((h) => h.hotel_id === u.hotel_id)?.name
                  : undefined;
                return (
                  <div
                    key={u.id}
                    className="p-4 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex flex-col justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#173B27] text-white">
                          {u.role.replace('_', ' ')}
                        </span>
                        <span className="font-mono text-[10px] text-stone-500">{targetRoute}</span>
                      </div>
                      <p className="font-bold text-sm text-stone-900 mt-2">{u.name}</p>
                      <p className="text-[11px] text-stone-500">{u.email}</p>
                      {hotelName && (
                        <p className="text-[11px] font-bold text-[#8A6124] mt-1">
                          Tenant: {hotelName}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => store.startImpersonation(u, targetRoute)}
                      className="w-full py-2 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View As {u.name.split(' ')[0]}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: SITE & APP CMS */}
      {activeTab === 'cms' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6 text-xs">
          <div className="flex items-center justify-between border-b border-stone-200 pb-4">
            <div>
              <h2 className="text-lg font-black font-serif text-stone-900">Site &amp; App CMS Controls</h2>
              <p className="text-stone-500 mt-0.5">
                Changes save immediately and update the live consumer website and app footer.
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-emerald-100 text-[#173B27] font-bold">
              Live Synced
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-3">
              <h3 className="font-bold text-sm text-[#173B27]">Hero Copy &amp; Feature Toggles</h3>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Hero Headline</label>
                <input
                  type="text"
                  value={store.settings.cms.heroHeadline}
                  onChange={(e) => store.updateCMS({ heroHeadline: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 font-semibold outline-none focus:border-[#173B27]"
                />
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">Hero Subheadline</label>
                <textarea
                  rows={2}
                  value={store.settings.cms.heroSubheadline}
                  onChange={(e) => store.updateCMS({ heroSubheadline: e.target.value })}
                  className="w-full p-3 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                />
              </div>

              {/* Apartments Coming Soon / Live Toggle */}
              <div className="p-4 rounded-2xl bg-[#F9F7F1] border border-[#B8863B]/40 flex items-center justify-between gap-4">
                <div>
                  <p className="font-bold text-stone-900">Apartments Section Master Toggle</p>
                  <p className="text-[11px] text-stone-600 mt-0.5">
                    When OFF, guests see Coming Soon + Landlord Inquiry form. When ON, live apartments appear immediately.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    store.updateCMS({ apartmentsLive: !store.settings.cms.apartmentsLive })
                  }
                  className={`px-4 py-2 rounded-xl font-extrabold text-xs shrink-0 cursor-pointer ${
                    store.settings.cms.apartmentsLive
                      ? 'bg-[#173B27] text-white'
                      : 'bg-stone-200 text-stone-800'
                  }`}
                >
                  {store.settings.cms.apartmentsLive ? 'LIVE' : 'COMING SOON'}
                </button>
              </div>

              {/* Platform Commission Rate (10-15%) */}
              <div className="p-4 rounded-2xl bg-[#F9F7F1] border border-stone-200 space-y-2">
                <div className="flex justify-between font-bold text-stone-900">
                  <span>Platform Booking Commission Rate</span>
                  <span className="font-mono text-[#173B27]">
                    {Math.round(store.settings.commissionRate * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={15}
                  step={1}
                  value={Math.round(store.settings.commissionRate * 100)}
                  onChange={(e) => store.updateCommissionRate(Number(e.target.value) / 100)}
                  className="w-full accent-[#173B27] cursor-pointer"
                />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className="font-bold text-sm text-[#173B27] flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-[#B8863B]" />
                <span>Support Contact &amp; Social Media Links</span>
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Support Phone</label>
                  <input
                    type="text"
                    value={store.settings.cms.supportPhone}
                    onChange={(e) => store.updateCMS({ supportPhone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    value={store.settings.cms.contactEmail}
                    onChange={(e) => store.updateCMS({ contactEmail: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-bold text-stone-700 mb-1">WhatsApp Support URL</label>
                <input
                  type="url"
                  value={store.settings.cms.supportWhatsApp}
                  onChange={(e) => store.updateCMS({ supportWhatsApp: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Instagram URL</label>
                  <input
                    type="url"
                    value={store.settings.cms.socialLinks.instagram}
                    onChange={(e) =>
                      store.updateCMS({
                        socialLinks: {
                          ...store.settings.cms.socialLinks,
                          instagram: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">X (Twitter) URL</label>
                  <input
                    type="url"
                    value={store.settings.cms.socialLinks.x}
                    onChange={(e) =>
                      store.updateCMS({
                        socialLinks: { ...store.settings.cms.socialLinks, x: e.target.value },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Facebook URL</label>
                  <input
                    type="url"
                    value={store.settings.cms.socialLinks.facebook}
                    onChange={(e) =>
                      store.updateCMS({
                        socialLinks: {
                          ...store.settings.cms.socialLinks,
                          facebook: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">TikTok URL</label>
                  <input
                    type="url"
                    value={store.settings.cms.socialLinks.tiktok}
                    onChange={(e) =>
                      store.updateCMS({
                        socialLinks: {
                          ...store.settings.cms.socialLinks,
                          tiktok: e.target.value,
                        },
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: LISTINGS, BOOSTS, PAYOUT MODES & 3D MEDIA MANAGER */}
      {activeTab === 'listings' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'hotels', label: `Hotels (${store.hotels.length})`, icon: Building },
              { id: 'media3d', label: '3D Room Media & Specs Editor', icon: Box },
              { id: 'restaurants', label: `Restaurants (${store.restaurants.length})`, icon: Utensils },
              { id: 'malls', label: `Malls (${store.malls.length})`, icon: Store },
              { id: 'apartments', label: `Apartments (${store.apartments.length})`, icon: Home },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setListingType(id as typeof listingType)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                  listingType === id
                    ? 'bg-[#B8863B] text-white border-[#B8863B]'
                    : 'bg-white text-stone-700 border-stone-200 hover:bg-stone-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          {listingType === 'hotels' && (
            <div className="space-y-4">
              {/* Quick Add Hotel */}
              <form
                onSubmit={handleAddHotelQuick}
                className="bg-white rounded-3xl p-4 border border-stone-200 flex flex-wrap items-end gap-3 text-xs"
              >
                <div className="flex-1 min-w-[180px]">
                  <label className="block font-bold text-stone-600 mb-1">Add New Hotel</label>
                  <input
                    type="text"
                    value={newHotelName}
                    onChange={(e) => setNewHotelName(e.target.value)}
                    placeholder="Property Name..."
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-600 mb-1">Location</label>
                  <select
                    value={newHotelArea}
                    onChange={(e) => setNewHotelArea(e.target.value as LocationArea)}
                    className="px-3 py-2 rounded-xl border border-stone-300 bg-white"
                  >
                    <option value="GRA">GRA</option>
                    <option value="Jos Road">Jos Road</option>
                    <option value="Shendam Road">Shendam Road</option>
                    <option value="Bukan Sidi">Bukan Sidi</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-600 mb-1">Base Rate (₦)</label>
                  <input
                    type="number"
                    value={newHotelPrice}
                    onChange={(e) => setNewHotelPrice(Number(e.target.value))}
                    className="w-28 px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#173B27] text-white font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Hotel
                </button>
              </form>

              <div className="space-y-3">
                {store.hotels.map((hotel) => (
                  <div
                    key={hotel.id}
                    className="bg-white rounded-3xl p-4 border border-stone-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-sm text-stone-900 font-serif">{hotel.name}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                            hotel.status === 'approved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {hotel.status}
                        </span>
                        {hotel.isSponsored && (
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#B8863B] text-white">
                            Featured Boost ON
                          </span>
                        )}
                      </div>
                      <p className="text-stone-500 mt-0.5">
                        {hotel.area} • {hotel.rooms.length} room types • Tenant ID:{' '}
                        <code className="text-[#173B27]">{hotel.hotel_id}</code>
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {/* Paid Top Boost Toggle */}
                      <button
                        onClick={() => store.toggleHotelSponsored(hotel.id)}
                        className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                          hotel.isSponsored
                            ? 'bg-[#B8863B] text-white border-[#B8863B]'
                            : 'bg-[#F9F7F1] text-stone-700 border-stone-300'
                        }`}
                      >
                        {hotel.isSponsored ? 'Boost: ON' : 'Boost: OFF'}
                      </button>

                      {/* Payout Mode Selector */}
                      <select
                        value={hotel.payoutMode}
                        onChange={(e) =>
                          store.setHotelPayoutMode(hotel.id, e.target.value as PayoutMode)
                        }
                        aria-label={`Payout mode for ${hotel.name}`}
                        className="px-2.5 py-1.5 rounded-xl border border-stone-300 bg-stone-50 font-semibold"
                      >
                        <option value="paystack_subaccount">Paystack Subaccount</option>
                        <option value="escrow_hold">Escrow Hold</option>
                      </select>

                      {hotel.status !== 'approved' && (
                        <button
                          onClick={() => store.approveHotel(hotel.id)}
                          className="px-3 py-1.5 rounded-xl bg-[#173B27] text-white font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                      )}

                      <button
                        onClick={() => store.deleteHotel(hotel.id)}
                        aria-label={`Delete ${hotel.name}`}
                        className="p-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {listingType === 'media3d' && selectedMediaHotel && selectedMediaRoom && (
            <form
              onSubmit={handleSaveRoom3DMedia}
              className="bg-white rounded-3xl p-6 border border-stone-200 space-y-4 text-xs"
            >
              <h3 className="font-bold text-base font-serif text-[#173B27]">
                3D Panorama URL, Room Size &amp; Verified Gadget Brands Manager
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Select Hotel</label>
                  <select
                    value={selectedMediaHotel.id}
                    onChange={(e) => {
                      const nextH = store.hotels.find((h) => h.id === e.target.value);
                      setMediaHotelId(e.target.value);
                      if (nextH?.rooms[0]) setMediaRoomId(nextH.rooms[0].id);
                    }}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold"
                  >
                    {store.hotels.map((h) => (
                      <option key={h.id} value={h.id}>
                        {h.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Select Room</label>
                  <select
                    value={selectedMediaRoom.id}
                    onChange={(e) => setMediaRoomId(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white font-semibold"
                  >
                    {selectedMediaHotel.rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.sizeSqm} sqm)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-stone-700 mb-1">
                    360° Equirectangular Panorama URL
                  </label>
                  <input
                    type="url"
                    value={editPanoUrl}
                    onChange={(e) => setEditPanoUrl(e.target.value)}
                    placeholder={selectedMediaRoom.panorama360.imageUrl}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
                <div>
                  <label className="block font-bold text-stone-700 mb-1">Room Size (sqm)</label>
                  <input
                    type="number"
                    value={editRoomSqm}
                    onChange={(e) => setEditRoomSqm(e.target.value)}
                    placeholder={String(selectedMediaRoom.sizeSqm)}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-stone-700 mb-1">
                  Verified Equipment &amp; Gadget Brands (comma-separated)
                </label>
                <input
                  type="text"
                  value={editGadgetsText}
                  onChange={(e) => setEditGadgetsText(e.target.value)}
                  placeholder={selectedMediaRoom.gadgetBrands.join(', ')}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300"
                />
              </div>

              {mediaSavedToast && (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-[#173B27] font-bold">
                  {mediaSavedToast}
                </div>
              )}

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-[#173B27] text-white font-bold cursor-pointer"
              >
                Save 3D Media &amp; Room Specs
              </button>
            </form>
          )}

          {listingType === 'restaurants' && (
            <div className="space-y-3">
              {store.restaurants.map((rest) => (
                <div
                  key={rest.id}
                  className="bg-white rounded-2xl p-4 border border-stone-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-sm text-stone-900">{rest.name}</span>
                    <p className="text-stone-500">
                      {rest.cuisine} • {rest.area} • {rest.menu.length} menu items
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => store.toggleRestaurantSponsored(rest.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                        rest.isSponsored
                          ? 'bg-[#B8863B] text-white border-[#B8863B]'
                          : 'bg-stone-50 text-stone-700 border-stone-300'
                      }`}
                    >
                      {rest.isSponsored ? 'Featured: ON' : 'Boost'}
                    </button>
                    <button
                      onClick={() => store.deleteRestaurant(rest.id)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {listingType === 'malls' && (
            <div className="space-y-3">
              {store.malls.map((mall) => (
                <div
                  key={mall.id}
                  className="bg-white rounded-2xl p-4 border border-stone-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-sm text-stone-900">{mall.name}</span>
                    <p className="text-stone-500">
                      {mall.category} • {mall.area} • {mall.items.length} concierge items
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => store.toggleMallSponsored(mall.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                        mall.isSponsored
                          ? 'bg-[#B8863B] text-white border-[#B8863B]'
                          : 'bg-stone-50 text-stone-700 border-stone-300'
                      }`}
                    >
                      {mall.isSponsored ? 'Featured: ON' : 'Boost'}
                    </button>
                    <button
                      onClick={() => store.deleteMall(mall.id)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {listingType === 'apartments' && (
            <div className="space-y-3">
              {store.apartments.map((apt) => (
                <div
                  key={apt.id}
                  className="bg-white rounded-2xl p-4 border border-stone-200 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-bold text-sm text-stone-900">{apt.name}</span>
                    <p className="text-stone-500">
                      {apt.area} • {apt.bedrooms} Bed • {formatNaira(apt.monthlyRent)}/mo
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => store.toggleApartmentSponsored(apt.id)}
                      className={`px-3 py-1.5 rounded-xl font-bold border cursor-pointer ${
                        apt.isSponsored
                          ? 'bg-[#B8863B] text-white border-[#B8863B]'
                          : 'bg-stone-50 text-stone-700 border-stone-300'
                      }`}
                    >
                      {apt.isSponsored ? 'Featured: ON' : 'Boost'}
                    </button>
                    <button
                      onClick={() => store.deleteApartment(apt.id)}
                      className="p-2 rounded-xl border border-rose-200 text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: CONCIERGE FULFILLMENT QUEUE */}
      {activeTab === 'concierge' && (
        <div className="space-y-3">
          {store.conciergeOrders.map((ord) => (
            <div
              key={ord.id}
              className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-3 text-xs"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-black text-[#173B27]">{ord.orderCode}</span>
                    <span className="px-2 py-0.5 rounded-full bg-[#B8863B]/15 text-[#8A6124] font-bold uppercase text-[10px]">
                      {ord.sourceType}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-stone-900 mt-0.5">{ord.vendorName}</h4>
                  <p className="text-stone-600">
                    Guest: <b>{ord.guestName}</b> ({ord.guestPhone}) • Deliver to:{' '}
                    <b>
                      {ord.deliveryLocation} {ord.roomNumber ? `(${ord.roomNumber})` : ''}
                    </b>
                  </p>
                </div>
                <span className="font-mono font-black text-base text-[#173B27]">
                  {formatNaira(ord.totalAmount)}
                </span>
              </div>

              <div className="bg-[#F9F7F1] p-3 rounded-2xl border border-stone-200 space-y-1">
                {ord.items.map((it) => (
                  <div key={it.id} className="flex justify-between">
                    <span>
                      {it.qty}× {it.name}
                    </span>
                    <span className="font-mono font-bold">{formatNaira(it.price * it.qty)}</span>
                  </div>
                ))}
              </div>

              {/* Status Workflow Buttons */}
              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                {ORDER_STATUSES.map((st) => (
                  <button
                    key={st}
                    onClick={() => store.updateConciergeOrderStatus(ord.id, st)}
                    className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                      ord.status === st
                        ? 'bg-[#173B27] text-white shadow-sm'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 5: STAFF & GRANULAR PERMISSIONS */}
      {activeTab === 'staff' && (
        <div className="space-y-6 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!staffName.trim() || !staffEmail.trim()) return;
              store.addStaffMember(staffName.trim(), staffEmail.trim(), staffPhone.trim(), staffPerms);
              setStaffName('');
              setStaffEmail('');
              setStaffPhone('');
            }}
            className="bg-white rounded-3xl p-5 border border-stone-200 space-y-4"
          >
            <h3 className="font-bold text-base font-serif text-[#173B27]">
              Add Palmnests Operations Worker
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                placeholder="Staff Full Name"
                className="px-3 py-2 rounded-xl border border-stone-300"
                required
              />
              <input
                type="email"
                value={staffEmail}
                onChange={(e) => setStaffEmail(e.target.value)}
                placeholder="worker@palmnests.com"
                className="px-3 py-2 rounded-xl border border-stone-300"
                required
              />
              <input
                type="tel"
                value={staffPhone}
                onChange={(e) => setStaffPhone(e.target.value)}
                placeholder="+234 800 000 0000"
                className="px-3 py-2 rounded-xl border border-stone-300"
                required
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {ALL_PERMISSIONS.map((p) => {
                const active = staffPerms.includes(p.key);
                return (
                  <button
                    type="button"
                    key={p.key}
                    onClick={() =>
                      setStaffPerms((prev) =>
                        prev.includes(p.key) ? prev.filter((x) => x !== p.key) : [...prev, p.key]
                      )
                    }
                    className={`px-3 py-1.5 rounded-full border font-bold cursor-pointer ${
                      active
                        ? 'bg-[#173B27] text-white border-[#173B27]'
                        : 'bg-stone-50 text-stone-700 border-stone-300'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#173B27] text-white font-bold cursor-pointer"
            >
              + Create Staff Member
            </button>
          </form>

          <div className="space-y-3">
            {staffMembers.map((worker) => (
              <div
                key={worker.id}
                className="bg-white rounded-3xl p-5 border border-stone-200 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-stone-900">{worker.name}</h4>
                    <p className="text-stone-500">
                      {worker.email} • {worker.phone}
                    </p>
                  </div>
                  <button
                    onClick={() => store.startImpersonation(worker, '/staff')}
                    className="px-3 py-1.5 rounded-xl bg-[#F9F7F1] border border-stone-300 text-[#173B27] font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect /staff
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {ALL_PERMISSIONS.map((perm) => {
                    const enabled = (worker.permissions || []).includes(perm.key);
                    return (
                      <button
                        key={perm.key}
                        onClick={() => store.toggleStaffPermission(worker.id, perm.key)}
                        className={`px-3 py-1.5 rounded-xl border font-bold flex items-center gap-1.5 cursor-pointer ${
                          enabled
                            ? 'bg-emerald-50 border-[#173B27] text-[#173B27]'
                            : 'bg-stone-50 border-stone-200 text-stone-400'
                        }`}
                      >
                        <Check className={`w-3.5 h-3.5 ${enabled ? 'opacity-100' : 'opacity-25'}`} />
                        <span>{perm.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SPONSORED AD SCHEDULER & LANDLORD INQUIRIES */}
      {activeTab === 'ads' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          {/* Sponsored Ad Notifications Scheduler */}
          <div className="bg-white rounded-3xl p-5 border border-stone-200 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-base font-serif text-[#173B27]">
                Sponsored Guest Ad Notifications
              </h3>
              <div className="flex items-center gap-2 bg-[#F9F7F1] px-3 py-1.5 rounded-xl border border-stone-200">
                <span className="font-bold text-stone-600">Daily Cap:</span>
                <select
                  value={store.settings.cms.dailyAdCap}
                  onChange={(e) => store.updateCMS({ dailyAdCap: Number(e.target.value) })}
                  className="font-mono font-black text-[#173B27] bg-transparent outline-none"
                >
                  {[1, 2, 3, 4, 5].map((n) => (
                    <option key={n} value={n}>
                      {n}/day {n === 3 ? '(Default)' : ''}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!adTitle.trim() || !adMessage.trim()) return;
                store.addAdCampaign({
                  title: adTitle,
                  vendorName: adVendor,
                  message: adMessage,
                  window: adWindow,
                  active: true,
                });
                setAdTitle('');
                setAdMessage('');
              }}
              className="space-y-2.5 p-3.5 rounded-2xl bg-[#F9F7F1] border border-stone-200"
            >
              <input
                type="text"
                value={adTitle}
                onChange={(e) => setAdTitle(e.target.value)}
                placeholder="Campaign headline..."
                className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white"
                required
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={adVendor}
                  onChange={(e) => setAdVendor(e.target.value)}
                  placeholder="Sponsored Vendor"
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white"
                />
                <select
                  value={adWindow}
                  onChange={(e) => setAdWindow(e.target.value as typeof adWindow)}
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-white"
                >
                  <option value="Breakfast (8:00 AM)">Breakfast (8:00 AM)</option>
                  <option value="Lunch (1:00 PM)">Lunch (1:00 PM)</option>
                  <option value="Dinner (7:00 PM)">Dinner (7:00 PM)</option>
                  <option value="Late Night (9:30 PM)">Late Night (9:30 PM)</option>
                  <option value="Check-In Welcome">Check-In Welcome</option>
                </select>
              </div>
              <textarea
                rows={2}
                value={adMessage}
                onChange={(e) => setAdMessage(e.target.value)}
                placeholder="Push notification message sent to booked hotel guests..."
                className="w-full p-2.5 rounded-xl border border-stone-300 bg-white"
                required
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#173B27] text-white font-bold cursor-pointer"
              >
                + Schedule Ad Campaign
              </button>
            </form>

            <div className="space-y-2.5">
              {store.adCampaigns.map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-2xl border border-stone-200 flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="text-[10px] font-extrabold text-[#B8863B] uppercase">
                      {c.window} • Sent {c.sentCount}×
                    </span>
                    <p className="font-bold text-stone-900">{c.title}</p>
                    <p className="text-[11px] text-stone-600 mt-0.5">{c.message}</p>
                  </div>
                  <button
                    onClick={() => store.dispatchAdCampaignNow(c.id)}
                    className="px-3 py-1.5 rounded-xl bg-[#B8863B] text-white font-bold flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Send className="w-3 h-3" /> Send Now
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Landlord Inquiries Inbox */}
          <div className="bg-white rounded-3xl p-5 border border-stone-200 space-y-4">
            <h3 className="font-bold text-base font-serif text-[#173B27]">
              Landlord Property Inquiries ({store.inquiries.length})
            </h3>
            <div className="space-y-3">
              {store.inquiries.map((inq) => (
                <div
                  key={inq.id}
                  className="p-4 rounded-2xl bg-[#F9F7F1] border border-stone-200 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="font-bold text-sm text-stone-900">{inq.propertyTitle}</span>
                      <p className="text-[11px] text-stone-600">
                        {inq.name} • {inq.phone} • {inq.email}
                      </p>
                      <p className="text-[11px] font-semibold text-[#173B27]">
                        {inq.propertyType} • {inq.unitsCount} units • {inq.location}
                      </p>
                    </div>
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        store.updateInquiryStatus(inq.id, e.target.value as typeof inq.status)
                      }
                      className="px-2 py-1 rounded-lg border border-stone-300 bg-white font-bold text-[11px]"
                    >
                      <option value="new">New</option>
                      <option value="contacted">Contacted</option>
                      <option value="converted">Converted</option>
                    </select>
                  </div>
                  <p className="text-[11px] text-stone-700 bg-white p-2.5 rounded-xl border border-stone-200">
                    {inq.details}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 7: GLOBAL BOOKINGS & USER MODERATION */}
      {activeTab === 'bookings' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-xs">
          <div className="lg:col-span-2 bg-white rounded-3xl p-5 border border-stone-200 space-y-3">
            <h3 className="font-bold text-base font-serif text-[#173B27]">
              All Platform Reservations ({store.bookings.length})
            </h3>
            {store.bookings.map((b) => {
              const comm = calculateCommission(b.totalAmount, store.settings.commissionRate);
              return (
                <div
                  key={b.id}
                  className="p-3.5 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-[#173B27]">{b.bookingCode}</span>
                      <span className="px-2 py-0.5 rounded bg-white border border-stone-300 text-[10px] font-bold uppercase">
                        {b.source}
                      </span>
                      <span className="text-[10px] font-bold text-stone-500 uppercase">
                        {b.status.replace('_', ' ')}
                      </span>
                    </div>
                    <p className="font-bold text-stone-900 mt-0.5">
                      {b.hotelName} — {b.roomName}
                    </p>
                    <p className="text-stone-600">
                      Guest: {b.userName} • {b.checkInDate} → {b.checkOutDate}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono font-black text-stone-900">{formatNaira(b.totalAmount)}</p>
                    <p className="text-[10px] font-bold text-[#8A6124]">
                      Commission: {formatNaira(comm.commissionAmount)}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="bg-white rounded-3xl p-5 border border-stone-200 space-y-3">
            <h3 className="font-bold text-base font-serif text-[#173B27]">Users Moderation</h3>
            {store.users.map((u) => (
              <div
                key={u.id}
                className="p-3 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between gap-2"
              >
                <div className="min-w-0">
                  <p className="font-bold text-stone-900 truncate">{u.name}</p>
                  <p className="text-[10px] text-stone-500 uppercase font-semibold">{u.role}</p>
                </div>
                {u.role !== 'super_admin' && (
                  <button
                    onClick={() => store.toggleUserBan(u.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer ${
                      u.isBanned
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}
                  >
                    {u.isBanned ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" /> Unban
                      </>
                    ) : (
                      <>
                        <Ban className="w-3 h-3" /> Ban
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
