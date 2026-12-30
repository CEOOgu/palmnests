import React, { useState } from 'react';
import { Hotel, Room, User, Review, Booking } from '../types';
import { formatNaira, getRoomAvailableUnits } from '../utils/bookingRules';
import { PanoramaViewer } from './PanoramaViewer';
import {
  Star,
  MapPin,
  ShieldCheck,
  Zap,
  Wifi,
  Car,
  Utensils,
  Check,
  Users,
  Bed,
  Eye,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  MessageSquare,
  ArrowRight,
  Maximize,
  Cpu,
  Crown,
} from 'lucide-react';

interface HotelDetailViewProps {
  hotel: Hotel;
  currentUser: User;
  allBookings: Booking[];
  lowDataMode: boolean;
  onBack: () => void;
  onBookRoom: (room: Room) => void;
  onAddReview: (review: Omit<Review, 'id' | 'date'>) => void;
}

export const HotelDetailView: React.FC<HotelDetailViewProps> = ({
  hotel,
  currentUser,
  allBookings,
  lowDataMode,
  onBack,
  onBookRoom,
  onAddReview,
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(hotel.rooms[0]?.id || '');
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'rooms' | 'amenities' | 'reviews'>('rooms');

  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewTags, setReviewTags] = useState<string[]>(['24/7 Power', 'Clean Room']);

  const hasCompletedStay = allBookings.some(
    (b) => b.hotel_id === hotel.hotel_id && b.status === 'completed' && b.userId === currentUser.id
  );

  const selectedRoom = hotel.rooms.find((r) => r.id === selectedRoomId) || hotel.rooms[0];

  // Shared live availability across next 5 days (reflects both App & Walk-in bookings!)
  const next5Days = Array.from({ length: 5 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    const iso = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    const unitsLeft = selectedRoom ? getRoomAvailableUnits(selectedRoom, allBookings, iso) : 0;
    return { iso, label, unitsLeft };
  });

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    onAddReview({
      targetId: hotel.id,
      targetType: 'hotel',
      userId: currentUser.id,
      userName: currentUser.name,
      rating: reviewRating,
      comment: reviewComment,
      tags: reviewTags,
      verifiedStay: true,
    });
    setReviewComment('');
    setShowReviewModal(false);
  };

  const toggleTag = (tag: string) => {
    setReviewTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const availableTags = [
    '24/7 Power',
    'Reliable AC',
    'Clean Room',
    'Tight Security',
    'Courteous Staff',
    'Great Breakfast',
  ];

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-12 animate-in fade-in">
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-100 text-[#173B27] text-xs font-bold transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Hotels</span>
        </button>
        <span className="text-xs text-stone-500 font-semibold flex items-center gap-1.5">
          {hotel.isSponsored && (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#B8863B] text-white text-[10px] font-extrabold">
              <Crown className="w-3 h-3" /> Featured
            </span>
          )}
          <span>Verified Property</span>
        </span>
      </div>

      {/* Main Hotel Banner & Photo Gallery */}
      <div className="relative rounded-3xl overflow-hidden bg-stone-900 shadow-xl border border-stone-200/50 mb-6">
        <div className="relative h-60 sm:h-80 w-full">
          <img
            src={hotel.gallery[activePhotoIdx] || hotel.featuredImage}
            alt={hotel.name}
            className="w-full h-full object-cover transition-all duration-300"
            loading={lowDataMode ? 'lazy' : 'eager'}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/30 to-transparent" />

          {hotel.gallery.length > 1 && (
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
              <button
                onClick={() =>
                  setActivePhotoIdx((prev) => (prev > 0 ? prev - 1 : hotel.gallery.length - 1))
                }
                className="pointer-events-auto p-2 rounded-full bg-stone-900/60 backdrop-blur-md text-stone-100 hover:bg-stone-900 transition-colors cursor-pointer"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() =>
                  setActivePhotoIdx((prev) => (prev < hotel.gallery.length - 1 ? prev + 1 : 0))
                }
                className="pointer-events-auto p-2 rounded-full bg-stone-900/60 backdrop-blur-md text-stone-100 hover:bg-stone-900 transition-colors cursor-pointer"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          <div className="absolute bottom-4 left-4 right-4 text-stone-50">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-[#173B27]/90 text-stone-100 border border-white/15">
                {hotel.area}
              </span>
              <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#B8863B] text-white shadow-xs">
                <Star className="w-3.5 h-3.5 fill-white" />
                {hotel.rating} ({hotel.reviewCount} verified reviews)
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight font-serif">
              {hotel.name}
            </h1>
            <p className="text-xs sm:text-sm text-stone-300 mt-1 flex items-center gap-1">
              <MapPin className="w-4 h-4 text-[#D8AD64] shrink-0" />
              <span>{hotel.address}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 mb-6 bg-white p-1.5 rounded-2xl border shadow-xs">
        <button
          onClick={() => setActiveTab('rooms')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'rooms'
              ? 'bg-[#173B27] text-stone-50 shadow-sm'
              : 'text-stone-600 hover:text-[#173B27]'
          }`}
        >
          Rooms & 3D Tours ({hotel.rooms.length})
        </button>
        <button
          onClick={() => setActiveTab('amenities')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'amenities'
              ? 'bg-[#173B27] text-stone-50 shadow-sm'
              : 'text-stone-600 hover:text-[#173B27]'
          }`}
        >
          Amenities & Power
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'reviews'
              ? 'bg-[#173B27] text-stone-50 shadow-sm'
              : 'text-stone-600 hover:text-[#173B27]'
          }`}
        >
          Reviews ({hotel.reviewCount})
        </button>
      </div>

      {/* TAB 1: ROOMS & 3D-FIRST VIEWER */}
      {activeTab === 'rooms' && selectedRoom && (
        <div className="space-y-6">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {hotel.rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => setSelectedRoomId(room.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  selectedRoom.id === room.id
                    ? 'bg-[#173B27] text-white shadow-md'
                    : 'bg-white border border-stone-200 text-stone-700 hover:bg-stone-100'
                }`}
              >
                <span>{room.name}</span>
                <span
                  className={`ml-2 font-mono ${
                    selectedRoom.id === room.id ? 'text-[#E3BA73]' : 'text-[#8A6124]'
                  }`}
                >
                  {formatNaira(room.pricePerNight)}
                </span>
              </button>
            ))}
          </div>

          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-6">
            {/* Room Header + Explicit Room Size (sqm) */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#173B27] bg-[#173B27]/10 px-2.5 py-0.5 rounded-md">
                    {selectedRoom.type.replace('_', ' ')}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-[#8A6124] bg-[#B8863B]/12 border border-[#B8863B]/30 px-2.5 py-0.5 rounded-md">
                    <Maximize className="w-3 h-3" />
                    {selectedRoom.sizeSqm} sqm
                  </span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 font-serif mt-1.5">
                  {selectedRoom.name}
                </h2>
                <div className="flex flex-wrap items-center gap-3 text-xs text-stone-600 mt-1 font-medium">
                  <span className="flex items-center gap-1">
                    <Bed className="w-4 h-4 text-[#173B27]" />
                    {selectedRoom.bedSize}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4 text-[#173B27]" />
                    Max {selectedRoom.maxGuests} Guests
                  </span>
                  <span>•</span>
                  <span className="font-bold text-[#173B27]">
                    Floor Area: {selectedRoom.sizeSqm} sqm
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between sm:flex-col sm:items-end gap-1">
                <div>
                  <span className="text-xs text-stone-500 block sm:text-right">Price per night</span>
                  <p className="text-2xl font-black text-[#173B27] font-mono">
                    {formatNaira(selectedRoom.pricePerNight)}
                  </p>
                </div>
                <button
                  onClick={() => onBookRoom(selectedRoom)}
                  className="px-6 py-3 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-stone-50 font-bold text-xs shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
                >
                  <span>Reserve Room</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* 3D-FIRST INTERACTIVE ROOM VIEWER */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-[#173B27]" />
                  <span>360° / 3D Interactive Suite Tour</span>
                </h3>
                <span className="text-[11px] text-[#8A6124] font-semibold">
                  Open doors & zoom finishes
                </span>
              </div>
              <PanoramaViewer
                imageUrl={selectedRoom.panorama360.imageUrl}
                roomName={selectedRoom.name}
                areas3D={selectedRoom.areas3D}
                photos={selectedRoom.photos}
                gadgetBrands={selectedRoom.gadgetBrands}
                lowDataMode={lowDataMode}
              />
            </div>

            {/* Verified Equipment & Gadget Brands */}
            <div className="bg-[#F9F7F1] rounded-2xl p-4 border border-[#B8863B]/30">
              <h3 className="font-bold text-sm text-[#173B27] flex items-center gap-2 mb-3">
                <Cpu className="w-4 h-4 text-[#B8863B]" />
                <span>Verified Equipment & Gadget Brands</span>
              </h3>
              <div className="flex flex-wrap gap-2">
                {selectedRoom.gadgetBrands.map((brand, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-bold text-stone-800 shadow-2xs"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-[#B8863B] shrink-0" />
                    <span>{brand}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* Room Appliances & Comforts */}
            <div>
              <h3 className="font-bold text-sm text-stone-900 mb-3">
                In-Room Appliances & Comforts
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {selectedRoom.appliances.map((appliance, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-medium"
                  >
                    <Check className="w-3.5 h-3.5 text-[#173B27] shrink-0" />
                    <span className="truncate">{appliance}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Real-Time Shared Availability Calendar (App + Front Desk synced) */}
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200">
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-xs text-stone-800 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#173B27]" />
                  <span>Live Shared Availability Calendar (App + Front Desk)</span>
                </span>
                <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-[#173B27]/10 text-[#173B27] font-bold">
                  Total Inventory: {selectedRoom.totalInventory} Units
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {next5Days.map((d) => (
                  <div
                    key={d.iso}
                    className={`p-2 rounded-xl border text-center ${
                      d.unitsLeft > 0
                        ? 'bg-white border-emerald-200'
                        : 'bg-rose-50 border-rose-200'
                    }`}
                  >
                    <span className="block text-[10px] font-bold text-stone-500">{d.label}</span>
                    <span
                      className={`block text-xs font-black mt-0.5 ${
                        d.unitsLeft > 0 ? 'text-[#173B27]' : 'text-rose-700'
                      }`}
                    >
                      {d.unitsLeft > 0 ? `${d.unitsLeft} Open` : 'Full'}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AMENITIES & POWER */}
      {activeTab === 'amenities' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-bold text-stone-900 font-serif mb-2">About {hotel.name}</h3>
            <p className="text-sm text-stone-700 leading-relaxed">{hotel.description}</p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="p-3 rounded-2xl bg-[#173B27]/8 border border-[#173B27]/20 flex items-center gap-3">
              <Zap className="w-5 h-5 text-[#173B27]" />
              <div>
                <p className="text-xs font-bold text-stone-900">24/7 Generator Power</p>
                <p className="text-[10px] text-stone-600">Heavy-duty standby power</p>
              </div>
            </div>
            {hotel.amenities.solarBackup && (
              <div className="p-3 rounded-2xl bg-[#B8863B]/10 border border-[#B8863B]/30 flex items-center gap-3">
                <Sparkles className="w-5 h-5 text-[#B8863B]" />
                <div>
                  <p className="text-xs font-bold text-stone-900">Solar Inverter Backup</p>
                  <p className="text-[10px] text-stone-600">Silent uninterrupted power</p>
                </div>
              </div>
            )}
            <div className="p-3 rounded-2xl bg-stone-100 border border-stone-200 flex items-center gap-3">
              <ShieldCheck className="w-5 h-5 text-[#173B27]" />
              <div>
                <p className="text-xs font-bold text-stone-900">24/7 Uniformed Security</p>
                <p className="text-[10px] text-stone-600">Gated perimeter & CCTV</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-stone-100 border border-stone-200 flex items-center gap-3">
              <Wifi className="w-5 h-5 text-[#173B27]" />
              <div>
                <p className="text-xs font-bold text-stone-900">High-Speed Wi-Fi</p>
                <p className="text-[10px] text-stone-600">Fiber internet throughout</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-stone-100 border border-stone-200 flex items-center gap-3">
              <Car className="w-5 h-5 text-[#173B27]" />
              <div>
                <p className="text-xs font-bold text-stone-900">Secured Parking</p>
                <p className="text-[10px] text-stone-600">Free compound parking</p>
              </div>
            </div>
            <div className="p-3 rounded-2xl bg-stone-100 border border-stone-200 flex items-center gap-3">
              <Utensils className="w-5 h-5 text-[#173B27]" />
              <div>
                <p className="text-xs font-bold text-stone-900">On-Site Restaurant</p>
                <p className="text-[10px] text-stone-600">Local & continental cuisine</p>
              </div>
            </div>
          </div>
          <div className="border-t border-stone-200 pt-4 flex items-center justify-between text-xs text-stone-600">
            <span>Hotel Desk: <b>{hotel.contactPhone}</b></span>
            <span>Landmark: <b>{hotel.location.landmark}</b></span>
          </div>
        </div>
      )}

      {/* TAB 3: REVIEWS */}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
            <div className="flex items-center gap-2">
              <span className="text-3xl font-black text-stone-900 font-serif">{hotel.rating}</span>
              <div>
                <div className="flex items-center text-[#B8863B]">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(hotel.rating) ? 'fill-[#B8863B]' : 'text-stone-300'
                      }`}
                    />
                  ))}
                </div>
                <span className="text-xs text-stone-500 font-semibold">
                  Based on {hotel.reviewCount} verified guest stays
                </span>
              </div>
            </div>
            {hasCompletedStay ? (
              <button
                onClick={() => setShowReviewModal(true)}
                className="px-4 py-2.5 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-stone-50 font-bold text-xs flex items-center gap-1.5 shadow-sm cursor-pointer"
              >
                <MessageSquare className="w-4 h-4" />
                <span>Write Verified Review</span>
              </button>
            ) : (
              <span className="text-xs font-semibold text-stone-500">
                Complete a stay to leave a verified review
              </span>
            )}
          </div>

          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-stone-900">Dr. Amina Danladi</span>
                  <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                    Verified Stay
                  </span>
                </div>
                <span className="text-xs font-bold text-stone-900 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 fill-[#B8863B] text-[#B8863B]" /> 5.0
                </span>
              </div>
              <p className="text-xs text-stone-700">
                "The power stayed on 24/7 and the 3D tour let me inspect the bathroom, LG inverter AC, and suite layout before booking."
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-2xl">
            <h3 className="text-lg font-bold text-stone-900 mb-1">Rate Your Stay at {hotel.name}</h3>
            <form onSubmit={handleReviewSubmit} className="space-y-4 mt-3">
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setReviewRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-7 h-7 ${
                        star <= reviewRating ? 'fill-[#B8863B] text-[#B8863B]' : 'text-stone-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {availableTags.map((tag) => (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`text-xs px-2.5 py-1 rounded-full border cursor-pointer ${
                      reviewTags.includes(tag)
                        ? 'bg-[#173B27] text-white border-[#173B27] font-bold'
                        : 'bg-stone-100 text-stone-700 border-stone-300'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share details about the room, appliances, and service..."
                className="w-full p-3 rounded-xl border border-stone-300 text-xs outline-none focus:border-[#173B27]"
                required
              />
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#173B27] text-white text-xs font-bold cursor-pointer"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
