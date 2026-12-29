import React, { useState } from 'react';
import { Hotel, LafiaArea } from '../types';
import { formatNaira } from '../utils/bookingRules';
import { LafiaMap } from './LafiaMap';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Users,
  Star,
  Zap,
  ShieldCheck,
  Wifi,
  Wind,
  Car,
  SlidersHorizontal,
  Map,
  List,
  Eye,
  Check,
  ArrowRight,
  Sparkles,
  Droplets,
} from 'lucide-react';

interface HotelDiscoveryViewProps {
  hotels: Hotel[];
  lowDataMode: boolean;
  onSelectHotel: (hotel: Hotel) => void;
}

export const HotelDiscoveryView: React.FC<HotelDiscoveryViewProps> = ({
  hotels,
  lowDataMode,
  onSelectHotel,
}) => {
  // Search parameters
  const [searchArea, setSearchArea] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [guestsCount, setGuestsCount] = useState<number>(1);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'rating' | 'distance'>('rating');

  // Filter sheet drawer state
  const [showFilterDrawer, setShowFilterDrawer] = useState<boolean>(false);
  const [priceMax, setPriceMax] = useState<number>(80000);
  const [minRating, setMinRating] = useState<number>(0);

  // Amenity filters
  const [filterAmenities, setFilterAmenities] = useState({
    generator247: false,
    solarBackup: false,
    ac: false,
    wifi: false,
    runningWater: false,
    security247: false,
    parking: false,
  });

  const [selectedMapHotelId, setSelectedMapHotelId] = useState<string | null>(hotels[0]?.id || null);

  // Area options
  const lafiaAreas: LafiaArea[] = [
    'GRA',
    'Jos Road',
    'Shendam Road',
    'Bukan Sidi',
    'College of Agriculture Area',
    'Doma Road',
    'Makurdi Bypass',
    'Government House Area',
  ];

  // Filter & sort logic
  const filteredHotels = hotels
    .filter((hotel) => {
      // Must be approved by admin
      if (hotel.status !== 'approved') return false;

      // Area filter
      if (searchArea !== 'all' && hotel.area !== searchArea) return false;

      // Text query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchName = hotel.name.toLowerCase().includes(q);
        const matchArea = hotel.area.toLowerCase().includes(q);
        const matchLandmark = hotel.location.landmark.toLowerCase().includes(q);
        if (!matchName && !matchArea && !matchLandmark) return false;
      }

      // Min rating
      if (hotel.rating < minRating) return false;

      // Price filter (based on lowest room price)
      const minRoomPrice = Math.min(...hotel.rooms.map((r) => r.pricePerNight));
      if (minRoomPrice > priceMax) return false;

      // Amenities filter
      if (filterAmenities.generator247 && !hotel.amenities.generator247) return false;
      if (filterAmenities.solarBackup && !hotel.amenities.solarBackup) return false;
      if (filterAmenities.ac && !hotel.amenities.ac) return false;
      if (filterAmenities.wifi && !hotel.amenities.wifi) return false;
      if (filterAmenities.runningWater && !hotel.amenities.runningWater) return false;
      if (filterAmenities.security247 && !hotel.amenities.security247) return false;
      if (filterAmenities.parking && !hotel.amenities.parking) return false;

      return true;
    })
    .sort((a, b) => {
      const minPriceA = Math.min(...a.rooms.map((r) => r.pricePerNight));
      const minPriceB = Math.min(...b.rooms.map((r) => r.pricePerNight));

      if (sortBy === 'price_asc') return minPriceA - minPriceB;
      if (sortBy === 'price_desc') return minPriceB - minPriceA;
      if (sortBy === 'rating') return b.rating - a.rating;
      if (sortBy === 'distance') return a.location.distanceFromCenterKm - b.location.distanceFromCenterKm;
      return 0;
    });

  const toggleAmenity = (key: keyof typeof filterAmenities) => {
    setFilterAmenities((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const activeFiltersCount =
    (searchArea !== 'all' ? 1 : 0) +
    (minRating > 0 ? 1 : 0) +
    (priceMax < 80000 ? 1 : 0) +
    Object.values(filterAmenities).filter(Boolean).length;

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-12 animate-in fade-in">
      {/* Hero Welcome Banner */}
      <div className="relative rounded-3xl overflow-hidden p-6 sm:p-8 mb-6 bg-gradient-to-br from-emerald-900 via-emerald-800 to-[#143224] text-stone-50 shadow-xl border border-emerald-700/40">
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-amber-400 text-stone-950 shadow-xs">
              Lafia, Nasarawa State
            </span>
            <span className="text-xs text-emerald-200 font-semibold flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-amber-300" />
              Verified 24/7 Power Hotels
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-serif text-white">
            Find & Tour Hotel Rooms in Lafia
          </h1>
          <p className="text-xs sm:text-sm text-stone-200 mt-2 leading-relaxed">
            Preview air-conditioned suites with 360° panoramic virtual tours, lock rooms for 10 minutes, and pay securely via Paystack or with a 1-hour pay-at-hotel hold fee.
          </p>
        </div>

        {/* Decorative palm leaf illustration opacity */}
        <div className="absolute right-0 bottom-0 opacity-15 pointer-events-none translate-x-10 translate-y-10">
          <svg className="w-80 h-80 text-white fill-current" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z" />
          </svg>
        </div>
      </div>

      {/* Primary Search & Discovery Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-stone-200 shadow-md mb-6 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Keyword Search */}
          <div className="sm:col-span-5 relative">
            <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
              Search Lafia Hotels
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Hotel name, landmark, or street..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50 text-stone-900 outline-none focus:border-emerald-700"
              />
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* Area Selector */}
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
              District / Area
            </label>
            <div className="relative">
              <select
                value={searchArea}
                onChange={(e) => setSearchArea(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50 text-stone-900 outline-none focus:border-emerald-700 appearance-none"
              >
                <option value="all">All Lafia Areas ({hotels.length} hotels)</option>
                {lafiaAreas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
              <MapPin className="w-4 h-4 text-emerald-700 absolute left-3 top-3" />
            </div>
          </div>

          {/* Filter & View Switcher Buttons */}
          <div className="sm:col-span-3 flex items-end gap-2">
            <button
              onClick={() => setShowFilterDrawer(!showFilterDrawer)}
              className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeFiltersCount > 0
                  ? 'bg-emerald-800 text-white border-emerald-800 shadow-sm'
                  : 'bg-stone-50 hover:bg-stone-100 text-stone-800 border-stone-300'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-amber-400 text-stone-950 text-[10px] flex items-center justify-center font-black">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* View Mode Toggle (List vs Map) */}
            <div className="flex bg-stone-200/80 p-0.5 rounded-xl border border-stone-300">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-white text-emerald-900 shadow-sm'
                    : 'text-stone-600 hover:text-stone-900'
                }`}
                aria-label="Map view"
              >
                <Map className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Collapsible Filter Tray */}
        {showFilterDrawer && (
          <div className="pt-4 mt-2 border-t border-stone-200 space-y-4 animate-in fade-in">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Max Price Slider */}
              <div>
                <div className="flex justify-between text-xs font-bold text-stone-800 mb-1">
                  <span>Max Price per Night</span>
                  <span className="font-mono text-emerald-800">{formatNaira(priceMax)}</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="80000"
                  step="2500"
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  className="w-full accent-emerald-800 cursor-pointer"
                />
              </div>

              {/* Min Rating */}
              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">
                  Guest Rating
                </label>
                <select
                  value={minRating}
                  onChange={(e) => setMinRating(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50 outline-none"
                >
                  <option value={0}>Any Guest Rating</option>
                  <option value={4.0}>★ 4.0 & above (Good)</option>
                  <option value={4.5}>★ 4.5 & above (Excellent)</option>
                  <option value={4.7}>★ 4.7 & above (Luxury Top Tier)</option>
                </select>
              </div>

              {/* Sort By */}
              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">Sort Hotels By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50 outline-none"
                >
                  <option value="rating">Highest Guest Rating</option>
                  <option value="price_asc">Price: Lowest to Highest</option>
                  <option value="price_desc">Price: Highest to Lowest</option>
                  <option value="distance">Distance from Lafia Center</option>
                </select>
              </div>
            </div>

            {/* Essential Amenities Filter (Requirement 2) */}
            <div>
              <span className="block text-xs font-bold text-stone-900 mb-2">
                Essential Amenities (Lafia Requirements)
              </span>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => toggleAmenity('generator247')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    filterAmenities.generator247
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>24/7 Generator Power</span>
                </button>

                <button
                  onClick={() => toggleAmenity('solarBackup')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    filterAmenities.solarBackup
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Solar Inverter Backup</span>
                </button>

                <button
                  onClick={() => toggleAmenity('ac')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    filterAmenities.ac
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  <Wind className="w-3.5 h-3.5" />
                  <span>Air Conditioning</span>
                </button>

                <button
                  onClick={() => toggleAmenity('wifi')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    filterAmenities.wifi
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  <Wifi className="w-3.5 h-3.5" />
                  <span>High-Speed Wi-Fi</span>
                </button>

                <button
                  onClick={() => toggleAmenity('runningWater')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    filterAmenities.runningWater
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  <Droplets className="w-3.5 h-3.5" />
                  <span>Continuous Water</span>
                </button>

                <button
                  onClick={() => toggleAmenity('security247')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    filterAmenities.security247
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>24/7 Security Guard</span>
                </button>

                <button
                  onClick={() => toggleAmenity('parking')}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                    filterAmenities.parking
                      ? 'bg-emerald-800 text-white border-emerald-800'
                      : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                  }`}
                >
                  <Car className="w-3.5 h-3.5" />
                  <span>Secured Parking</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <span className="text-xs text-stone-600 font-bold">
          Found {filteredHotels.length} verified hotel{filteredHotels.length === 1 ? '' : 's'} in Lafia
        </span>
        <span className="text-[11px] text-stone-500">
          Showing best rates in NGN (₦)
        </span>
      </div>

      {/* VIEW MODE 1: INTERACTIVE LAFIA MAP VIEW */}
      {viewMode === 'map' ? (
        <div className="mb-6">
          <LafiaMap
            hotels={filteredHotels}
            selectedHotelId={selectedMapHotelId}
            onSelectHotel={(id) => setSelectedMapHotelId(id)}
            onViewHotelDetails={(h) => onSelectHotel(h)}
          />
        </div>
      ) : (
        /* VIEW MODE 2: HOTEL CARDS GRID */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredHotels.map((hotel) => {
            const minPrice = Math.min(...hotel.rooms.map((r) => r.pricePerNight));
            const has360 = hotel.rooms.some((r) => r.panorama360?.imageUrl);

            return (
              <div
                key={hotel.id}
                className="group bg-white rounded-3xl overflow-hidden border border-stone-200/90 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col"
              >
                {/* Photo & Badges */}
                <div className="relative h-56 w-full overflow-hidden bg-stone-900">
                  <img
                    src={hotel.featuredImage}
                    alt={hotel.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading={lowDataMode ? 'lazy' : 'eager'}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/75 via-transparent to-transparent" />

                  {/* Top badges */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between">
                    <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-900/85 backdrop-blur-md text-emerald-100 border border-emerald-500/30">
                      {hotel.area}
                    </span>

                    {has360 && (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-amber-400 text-stone-950 shadow-md">
                        <Eye className="w-3.5 h-3.5" />
                        <span>360° Room Tour</span>
                      </span>
                    )}
                  </div>

                  {/* Distance from center & verified rating */}
                  <div className="absolute bottom-3 inset-x-3 text-white flex items-end justify-between">
                    <span className="text-xs text-stone-200 flex items-center gap-1 drop-shadow">
                      <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{hotel.location.distanceFromCenterKm} km from Lafia Center</span>
                    </span>
                    <div className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-white text-stone-900 shadow">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
                      <span>{hotel.rating}</span>
                      <span className="text-stone-400 font-normal">({hotel.reviewCount})</span>
                    </div>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-bold text-lg text-stone-900 font-serif leading-tight">
                      {hotel.name}
                    </h3>
                    <p className="text-xs text-stone-600 line-clamp-2 mt-1">
                      {hotel.tagline}
                    </p>

                    {/* Key Amenities Badges */}
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {hotel.amenities.generator247 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-800 border border-emerald-200">
                          <Zap className="w-3 h-3 text-emerald-600" /> 24/7 Power
                        </span>
                      )}
                      {hotel.amenities.solarBackup && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200">
                          <Sparkles className="w-3 h-3 text-amber-600" /> Solar Backup
                        </span>
                      )}
                      {hotel.amenities.ac && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
                          <Wind className="w-3 h-3" /> AC
                        </span>
                      )}
                      {hotel.amenities.wifi && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
                          <Wifi className="w-3 h-3" /> Wi-Fi
                        </span>
                      )}
                      {hotel.amenities.security247 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-stone-100 text-stone-700">
                          <ShieldCheck className="w-3 h-3" /> Guard
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Price & CTA Button */}
                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-stone-500 block">Starting from</span>
                      <p className="text-lg font-black text-emerald-900 font-mono">
                        {formatNaira(minPrice)}
                        <span className="text-xs font-normal text-stone-500"> / night</span>
                      </p>
                    </div>

                    <button
                      onClick={() => onSelectHotel(hotel)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-stone-50 font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
                    >
                      <span>Explore Rooms</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
