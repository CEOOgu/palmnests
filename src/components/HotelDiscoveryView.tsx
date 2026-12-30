import React, { useState } from 'react';
import { Hotel, LocationArea } from '../types';
import { formatNaira, sortSponsoredFirst } from '../utils/bookingRules';
import { LafiaMap } from './LafiaMap';
import palmnestsLogo from '../../palmnests-logo.png';
import {
  Search,
  MapPin,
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
  ArrowRight,
  Sparkles,
  Droplets,
  Crown,
} from 'lucide-react';

interface HotelDiscoveryViewProps {
  hotels: Hotel[];
  lowDataMode: boolean;
  heroHeadline: string;
  heroSubheadline: string;
  onSelectHotel: (hotel: Hotel) => void;
}

export const HotelDiscoveryView: React.FC<HotelDiscoveryViewProps> = ({
  hotels,
  lowDataMode,
  heroHeadline,
  heroSubheadline,
  onSelectHotel,
}) => {
  const [searchArea, setSearchArea] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [sortBy, setSortBy] = useState<'price_asc' | 'price_desc' | 'rating' | 'distance'>('rating');

  const [showFilterDrawer, setShowFilterDrawer] = useState<boolean>(false);
  const [priceMax, setPriceMax] = useState<number>(80000);
  const [minRating, setMinRating] = useState<number>(0);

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

  const locationAreas: LocationArea[] = [
    'GRA',
    'Jos Road',
    'Shendam Road',
    'Bukan Sidi',
    'College of Agriculture Area',
    'Doma Road',
    'Makurdi Bypass',
    'Government House Area',
  ];

  // Filter & sort with Paid Boost / Sponsored hotels ALWAYS floating to the top
  const matchingHotels = hotels.filter((hotel) => {
    if (hotel.status !== 'approved') return false;
    if (searchArea !== 'all' && hotel.area !== searchArea) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = hotel.name.toLowerCase().includes(q);
      const matchArea = hotel.area.toLowerCase().includes(q);
      const matchAddress = hotel.address.toLowerCase().includes(q);
      const matchLandmark = hotel.location.landmark.toLowerCase().includes(q);
      if (!matchName && !matchArea && !matchAddress && !matchLandmark) return false;
    }
    if (hotel.rating < minRating) return false;
    const minRoomPrice = Math.min(...hotel.rooms.map((r) => r.pricePerNight));
    if (minRoomPrice > priceMax) return false;

    if (filterAmenities.generator247 && !hotel.amenities.generator247) return false;
    if (filterAmenities.solarBackup && !hotel.amenities.solarBackup) return false;
    if (filterAmenities.ac && !hotel.amenities.ac) return false;
    if (filterAmenities.wifi && !hotel.amenities.wifi) return false;
    if (filterAmenities.runningWater && !hotel.amenities.runningWater) return false;
    if (filterAmenities.security247 && !hotel.amenities.security247) return false;
    if (filterAmenities.parking && !hotel.amenities.parking) return false;
    return true;
  });

  const filteredHotels = sortSponsoredFirst(matchingHotels, (a, b) => {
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
      {/* Deep-Green Luxury Hero Card with Centered Faint Logo Watermark */}
      <div className="relative rounded-3xl overflow-hidden p-6 sm:p-8 mb-6 bg-gradient-to-br from-[#173B27] via-[#1d4830] to-[#0f291b] text-stone-50 shadow-xl border border-[#173B27]/80">
        <div className="relative z-10 max-w-2xl">
          <div className="flex flex-wrap items-center gap-2 mb-2.5">
            <span className="px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#B8863B] text-white shadow-xs">
              Verified 360° Stays
            </span>
            <span className="text-xs text-stone-200 font-semibold flex items-center gap-1">
              <Zap className="w-3.5 h-3.5 text-[#D8AD64]" />
              Verified 24/7 Power Hotels
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight font-serif text-white">
            {heroHeadline}
          </h1>
          <p className="text-xs sm:text-sm text-stone-200/95 mt-2 leading-relaxed">
            {heroSubheadline}
          </p>
        </div>

        {/* Centered Subtle Palmnests Logo Watermark (NEVER clipped) */}
        <img
          src={palmnestsLogo}
          alt=""
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-56 sm:w-64 opacity-10 brightness-0 invert pointer-events-none select-none"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Primary Search & Discovery Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-stone-200 shadow-md mb-6 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Keyword Search */}
          <div className="sm:col-span-5 relative">
            <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
              Search Hotels & Cities
            </label>
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="City, hotel name, or landmark..."
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50 text-stone-900 outline-none focus:border-[#173B27]"
              />
              <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
            </div>
          </div>

          {/* Location Selector */}
          <div className="sm:col-span-4">
            <label className="block text-[11px] font-bold text-stone-500 uppercase tracking-wider mb-1">
              Location / City
            </label>
            <div className="relative">
              <select
                value={searchArea}
                onChange={(e) => setSearchArea(e.target.value)}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50 text-stone-900 outline-none focus:border-[#173B27] appearance-none"
              >
                <option value="all">All Locations</option>
                {locationAreas.map((area) => (
                  <option key={area} value={area}>
                    {area}
                  </option>
                ))}
              </select>
              <MapPin className="w-4 h-4 text-[#173B27] absolute left-3 top-3" />
            </div>
          </div>

          {/* Filter & View Switcher Buttons */}
          <div className="sm:col-span-3 flex items-end gap-2">
            <button
              onClick={() => setShowFilterDrawer(!showFilterDrawer)}
              className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeFiltersCount > 0
                  ? 'bg-[#173B27] text-white border-[#173B27] shadow-sm'
                  : 'bg-[#F9F7F1] hover:bg-stone-100 text-[#173B27] border-stone-300'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Filters</span>
              {activeFiltersCount > 0 && (
                <span className="w-4 h-4 rounded-full bg-[#B8863B] text-white text-[10px] flex items-center justify-center font-black">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <div className="flex bg-[#F9F7F1] p-0.5 rounded-xl border border-stone-300">
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#173B27] text-white shadow-sm'
                    : 'text-stone-600 hover:text-[#173B27]'
                }`}
                aria-label="List view"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('map')}
                className={`p-2 rounded-lg transition-colors cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-[#173B27] text-white shadow-sm'
                    : 'text-stone-600 hover:text-[#173B27]'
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
              <div>
                <div className="flex justify-between text-xs font-bold text-stone-800 mb-1">
                  <span>Max Price per Night</span>
                  <span className="font-mono text-[#173B27]">{formatNaira(priceMax)}</span>
                </div>
                <input
                  type="range"
                  min="10000"
                  max="80000"
                  step="2500"
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  className="w-full accent-[#173B27] cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">Guest Rating</label>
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

              <div>
                <label className="block text-xs font-bold text-stone-800 mb-1">Sort Hotels By</label>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50 outline-none"
                >
                  <option value="rating">Highest Guest Rating</option>
                  <option value="price_asc">Price: Lowest to Highest</option>
                  <option value="price_desc">Price: Highest to Lowest</option>
                  <option value="distance">Distance from City Center</option>
                </select>
              </div>
            </div>

            <div>
              <span className="block text-xs font-bold text-stone-900 mb-2">Essential Amenities</span>
              <div className="flex flex-wrap gap-2">
                {[
                  { key: 'generator247', label: '24/7 Generator Power', icon: Zap },
                  { key: 'solarBackup', label: 'Solar Inverter Backup', icon: Sparkles },
                  { key: 'ac', label: 'Air Conditioning', icon: Wind },
                  { key: 'wifi', label: 'High-Speed Wi-Fi', icon: Wifi },
                  { key: 'runningWater', label: 'Continuous Water', icon: Droplets },
                  { key: 'security247', label: '24/7 Security Guard', icon: ShieldCheck },
                  { key: 'parking', label: 'Secured Parking', icon: Car },
                ].map(({ key, label, icon: Icon }) => {
                  const active = filterAmenities[key as keyof typeof filterAmenities];
                  return (
                    <button
                      key={key}
                      onClick={() => toggleAmenity(key as keyof typeof filterAmenities)}
                      className={`px-3 py-1.5 rounded-full text-xs font-bold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#173B27] text-white border-[#173B27]'
                          : 'bg-stone-50 text-stone-700 border-stone-300 hover:bg-stone-100'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5 text-[#B8863B]" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-4 px-1">
        <span className="text-xs text-stone-600 font-bold">
          Found {filteredHotels.length} verified hotel{filteredHotels.length === 1 ? '' : 's'}
        </span>
        <span className="text-[11px] text-stone-500">Showing best rates in NGN (₦)</span>
      </div>

      {/* Map vs Cards Grid */}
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredHotels.map((hotel) => {
            const minPrice = Math.min(...hotel.rooms.map((r) => r.pricePerNight));
            const has360 = hotel.rooms.some((r) => r.panorama360?.imageUrl);

            return (
              <div
                key={hotel.id}
                className={`group bg-white rounded-3xl overflow-hidden border shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col ${
                  hotel.isSponsored
                    ? 'border-[#B8863B]/60 ring-1 ring-[#B8863B]/20'
                    : 'border-stone-200/90'
                }`}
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

                  <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {hotel.isSponsored && (
                        <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#B8863B] text-white shadow-md">
                          <Crown className="w-3 h-3" />
                          <span>Featured</span>
                        </span>
                      )}
                      <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-[#173B27]/90 backdrop-blur-md text-stone-100 border border-white/15">
                        {hotel.area}
                      </span>
                    </div>

                    {has360 && (
                      <span className="flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-stone-950/75 backdrop-blur-md text-[#E3BA73] border border-[#B8863B]/40 shadow-md shrink-0">
                        <Eye className="w-3.5 h-3.5" />
                        <span>3D Tour</span>
                      </span>
                    )}
                  </div>

                  <div className="absolute bottom-3 inset-x-3 text-white flex items-end justify-between">
                    <span className="text-xs text-stone-200 flex items-center gap-1 drop-shadow">
                      <MapPin className="w-3.5 h-3.5 text-[#D8AD64]" />
                      <span>{hotel.location.distanceFromCenterKm} km from City Center</span>
                    </span>
                    <div className="flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full bg-white text-stone-900 shadow">
                      <Star className="w-3.5 h-3.5 fill-[#B8863B] text-[#B8863B]" />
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
                    <p className="text-xs text-stone-600 line-clamp-2 mt-1">{hotel.tagline}</p>

                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {hotel.amenities.generator247 && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#173B27]/8 text-[#173B27] border border-[#173B27]/20">
                          <Zap className="w-3 h-3 text-[#173B27]" /> 24/7 Power
                        </span>
                      )}
                      {hotel.amenities.solarBackup && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#B8863B]/10 text-[#8A6124] border border-[#B8863B]/30">
                          <Sparkles className="w-3 h-3 text-[#B8863B]" /> Solar Backup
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

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                    <div>
                      <span className="text-[11px] text-stone-500 block">Starting from</span>
                      <p className="text-lg font-black text-[#173B27] font-mono">
                        {formatNaira(minPrice)}
                        <span className="text-xs font-normal text-stone-500"> / night</span>
                      </p>
                    </div>

                    <button
                      onClick={() => onSelectHotel(hotel)}
                      className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-stone-50 font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer"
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
