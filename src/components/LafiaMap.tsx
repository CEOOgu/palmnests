import React, { useState } from 'react';
import { Hotel } from '../types';
import { formatNaira } from '../utils/bookingRules';
import { MapPin, Navigation, Star, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface LafiaMapProps {
  hotels: Hotel[];
  selectedHotelId: string | null;
  onSelectHotel: (hotelId: string) => void;
  onViewHotelDetails: (hotel: Hotel) => void;
}

export const LafiaMap: React.FC<LafiaMapProps> = ({
  hotels,
  selectedHotelId,
  onSelectHotel,
  onViewHotelDetails,
}) => {
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const activeHotel = hotels.find((h) => h.id === selectedHotelId) || hotels[0];

  // Map coordinate projections for Lafia city layout (approx bounds: 8.46N - 8.52N, 8.49E - 8.54E)
  // We normalize to percentage coordinates (x: 5% to 95%, y: 5% to 95%)
  const minLat = 8.47;
  const maxLat = 8.52;
  const minLng = 8.50;
  const maxLng = 8.54;

  const getCoordinates = (lat: number, lng: number) => {
    const x = ((lng - minLng) / (maxLng - minLng)) * 80 + 10;
    // Invert lat for SVG Y (higher lat is north, lower Y)
    const y = ((maxLat - lat) / (maxLat - minLat)) * 75 + 12;
    return {
      x: Math.min(90, Math.max(10, x)),
      y: Math.min(88, Math.max(12, y)),
    };
  };

  return (
    <div className="relative w-full h-[480px] md:h-[540px] rounded-2xl overflow-hidden bg-[#e5ded4] border border-amber-900/20 shadow-inner select-none">
      {/* Map Canvas SVG with stylized Lafia roads and districts */}
      <svg
        className="w-full h-full"
        viewBox="0 0 1000 650"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="mapBg" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f5eedf" />
            <stop offset="50%" stopColor="#ece2cf" />
            <stop offset="100%" stopColor="#e3d6be" />
          </linearGradient>
          <pattern id="gridPattern" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#d5c7ad" strokeWidth="0.8" opacity="0.4" />
          </pattern>
        </defs>

        <rect width="1000" height="650" fill="url(#mapBg)" />
        <rect width="1000" height="650" fill="url(#gridPattern)" />

        {/* Lafia Districts / Vegetation Polygons */}
        <path
          d="M 50,50 Q 200,80 320,40 T 480,90 L 450,220 L 120,200 Z"
          fill="#d8ead9"
          opacity="0.6"
        />
        <path
          d="M 450,250 Q 650,280 850,220 L 920,450 L 520,480 Z"
          fill="#dbe9db"
          opacity="0.5"
        />
        <path
          d="M 180,320 Q 380,350 480,420 L 420,590 L 150,560 Z"
          fill="#d7e8d8"
          opacity="0.7"
        />

        {/* Major Lafia Arteries & Expressways */}
        {/* Jos Road (North-South arterial) */}
        <path
          d="M 480,0 L 490,140 Q 500,220 520,320 L 535,460 L 550,650"
          stroke="#baa88c"
          strokeWidth="16"
          strokeLinecap="round"
          fill="none"
        />
        <path
          d="M 480,0 L 490,140 Q 500,220 520,320 L 535,460 L 550,650"
          stroke="#fdfbf7"
          strokeWidth="10"
          strokeLinecap="round"
          fill="none"
        />

        {/* Shendam Road (Eastbound) */}
        <path
          d="M 520,320 Q 640,310 820,290 L 1000,270"
          stroke="#baa88c"
          strokeWidth="14"
          fill="none"
        />
        <path
          d="M 520,320 Q 640,310 820,290 L 1000,270"
          stroke="#fdfbf7"
          strokeWidth="8"
          fill="none"
        />

        {/* Doma Road (South-West) */}
        <path
          d="M 520,320 Q 420,390 280,480 L 80,620"
          stroke="#baa88c"
          strokeWidth="12"
          fill="none"
        />
        <path
          d="M 520,320 Q 420,390 280,480 L 80,620"
          stroke="#fdfbf7"
          strokeWidth="7"
          fill="none"
        />

        {/* Bukan Sidi Boulevard */}
        <path
          d="M 500,220 Q 360,200 200,180 L 0,160"
          stroke="#c7b69c"
          strokeWidth="10"
          fill="none"
        />
        <path
          d="M 500,220 Q 360,200 200,180 L 0,160"
          stroke="#ffffff"
          strokeWidth="6"
          fill="none"
        />

        {/* Makurdi Bypass */}
        <path
          d="M 80,620 Q 320,590 550,650 L 900,640"
          stroke="#baa88c"
          strokeWidth="14"
          fill="none"
        />
        <path
          d="M 80,620 Q 320,590 550,650 L 900,640"
          stroke="#fbfaf7"
          strokeWidth="8"
          fill="none"
        />

        {/* Road Labels */}
        <text x="510" y="70" fill="#7a6750" fontSize="13" fontWeight="700" letterSpacing="1">
          TO AKWANGA / JOS ➔
        </text>
        <text x="750" y="275" fill="#7a6750" fontSize="13" fontWeight="700" letterSpacing="1">
          SHENDAM ROAD ➔
        </text>
        <text x="180" y="440" fill="#7a6750" fontSize="13" fontWeight="700" letterSpacing="1">
          DOMA ROAD ➔
        </text>
        <text x="160" y="165" fill="#7a6750" fontSize="12" fontWeight="700">
          BUKAN SIDI
        </text>
        <text x="540" y="380" fill="#2d6a4f" fontSize="14" fontWeight="800">
          LAFIA GRA (GOVT HOUSE)
        </text>
        <text x="460" y="620" fill="#7a6750" fontSize="13" fontWeight="700">
          MAKURDI BYPASS ➔
        </text>

        {/* District Badges */}
        <circle cx="520" cy="320" r="14" fill="#1b4332" opacity="0.2" />
        <circle cx="520" cy="320" r="6" fill="#1b4332" />
        <text x="532" y="324" fill="#1b4332" fontSize="11" fontWeight="700">
          Lafia Central Roundabout
        </text>
      </svg>

      {/* Interactive Hotel Markers Overlaid */}
      <div className="absolute inset-0 pointer-events-none">
        {hotels.map((hotel) => {
          const coords = getCoordinates(hotel.location.lat, hotel.location.lng);
          const isSelected = selectedHotelId === hotel.id;
          const minPrice = Math.min(...hotel.rooms.map((r) => r.pricePerNight));

          return (
            <div
              key={hotel.id}
              style={{
                left: `${coords.x}%`,
                top: `${coords.y}%`,
                transform: 'translate(-50%, -100%)',
              }}
              className="absolute pointer-events-auto transition-transform duration-200"
            >
              <button
                onClick={() => onSelectHotel(hotel.id)}
                className={`group flex items-center gap-1.5 px-2.5 py-1.5 rounded-full shadow-lg border text-xs font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-emerald-800 text-stone-50 border-emerald-400 scale-110 ring-4 ring-emerald-500/30'
                    : 'bg-stone-50 text-emerald-950 border-stone-300 hover:bg-emerald-50 hover:border-emerald-600'
                }`}
                aria-label={`View ${hotel.name} at ${formatNaira(minPrice)} per night`}
              >
                <div
                  className={`w-2 h-2 rounded-full ${
                    isSelected ? 'bg-amber-400 animate-pulse' : 'bg-emerald-600'
                  }`}
                />
                <span>{formatNaira(minPrice)}</span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Map Controls */}
      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-xl border border-stone-200 shadow-sm flex items-center gap-2 text-xs font-semibold text-emerald-950">
        <Navigation className="w-4 h-4 text-emerald-700" />
        <span>Lafia City Map Guide</span>
      </div>

      {/* Selected Hotel Quick Preview Card (Floating at bottom) */}
      {activeHotel && (
        <div className="absolute bottom-3 left-3 right-3 md:left-6 md:right-auto md:w-96 bg-stone-50/98 backdrop-blur-md border border-stone-300/80 rounded-2xl p-3.5 shadow-xl transition-all animate-in fade-in slide-in-from-bottom-2">
          <div className="flex gap-3">
            <img
              src={activeHotel.featuredImage}
              alt={activeHotel.name}
              className="w-20 h-20 rounded-xl object-cover shrink-0 shadow-sm"
              loading="lazy"
            />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-emerald-800 font-semibold mb-0.5">
                <span className="truncate">{activeHotel.area}</span>
                <span>•</span>
                <span className="flex items-center text-amber-600">
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500 mr-0.5" />
                  {activeHotel.rating}
                </span>
              </div>
              <h4 className="font-bold text-sm text-stone-900 truncate">
                {activeHotel.name}
              </h4>
              <p className="text-xs text-stone-600 truncate mt-0.5">
                {activeHotel.location.landmark}
              </p>
              <div className="flex items-center justify-between mt-2">
                <span className="text-xs font-bold text-emerald-900">
                  From {formatNaira(Math.min(...activeHotel.rooms.map((r) => r.pricePerNight)))}
                  <span className="font-normal text-stone-500">/nt</span>
                </span>
                <button
                  onClick={() => onViewHotelDetails(activeHotel)}
                  className="flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-emerald-800 text-stone-50 hover:bg-emerald-700 transition-colors cursor-pointer"
                >
                  <span>Select</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
