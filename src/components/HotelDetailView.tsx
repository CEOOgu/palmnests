import React, { useState } from 'react';
import { Hotel, Room, User, Review, Booking } from '../types';
import { formatNaira } from '../utils/bookingRules';
import { PanoramaViewer } from './PanoramaViewer';
import {
  Star,
  MapPin,
  Phone,
  ShieldCheck,
  Zap,
  Wifi,
  Wind,
  Car,
  Utensils,
  Coffee,
  Check,
  Users,
  Bed,
  Eye,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Tv,
  Refrigerator,
  Clock,
  Sparkles,
  MessageSquare,
  ArrowRight,
} from 'lucide-react';

interface HotelDetailViewProps {
  hotel: Hotel;
  currentUser: User;
  userBookings: Booking[];
  lowDataMode: boolean;
  onBack: () => void;
  onBookRoom: (room: Room) => void;
  onAddReview: (review: Omit<Review, 'id' | 'date'>) => void;
}

export const HotelDetailView: React.FC<HotelDetailViewProps> = ({
  hotel,
  currentUser,
  userBookings,
  lowDataMode,
  onBack,
  onBookRoom,
  onAddReview,
}) => {
  const [selectedRoomId, setSelectedRoomId] = useState<string>(hotel.rooms[0]?.id || '');
  const [activePhotoIdx, setActivePhotoIdx] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'rooms' | 'amenities' | 'reviews'>('rooms');

  // Review modal state
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewTags, setReviewTags] = useState<string[]>(['24/7 Power', 'Clean Room']);

  // Check if current user has a completed stay at this hotel
  const hasCompletedStay = userBookings.some(
    (b) => b.hotelId === hotel.id && b.status === 'completed' && b.userId === currentUser.id
  );

  const selectedRoom = hotel.rooms.find((r) => r.id === selectedRoomId) || hotel.rooms[0];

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
    alert('Thank you! Your verified stay review was submitted.');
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
      {/* Top Navigation */}
      <div className="flex items-center justify-between mb-4">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Back to Hotels</span>
        </button>
        <span className="text-xs text-stone-500 font-semibold">
          Lafia, Nasarawa State
        </span>
      </div>

      {/* Main Hotel Banner & Photo Gallery */}
      <div className="relative rounded-3xl overflow-hidden bg-stone-900 shadow-xl border border-stone-200/50 mb-6">
        <div className="relative h-64 sm:h-96 w-full">
          <img
            src={hotel.gallery[activePhotoIdx] || hotel.featuredImage}
            alt={hotel.name}
            className="w-full h-full object-cover transition-all duration-300"
            loading={lowDataMode ? 'lazy' : 'eager'}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/85 via-stone-950/30 to-transparent" />

          {/* Photo Navigation arrows */}
          {hotel.gallery.length > 1 && (
            <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 flex justify-between pointer-events-none">
              <button
                onClick={() =>
                  setActivePhotoIdx((prev) => (prev > 0 ? prev - 1 : hotel.gallery.length - 1))
                }
                className="pointer-events-auto p-2 rounded-full bg-stone-900/60 backdrop-blur-md text-stone-100 hover:bg-stone-900 transition-colors"
                aria-label="Previous photo"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() =>
                  setActivePhotoIdx((prev) => (prev < hotel.gallery.length - 1 ? prev + 1 : 0))
                }
                className="pointer-events-auto p-2 rounded-full bg-stone-900/60 backdrop-blur-md text-stone-100 hover:bg-stone-900 transition-colors"
                aria-label="Next photo"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {/* Hotel Title Overlaid on Image */}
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

        {/* Gallery Thumbnails Strip */}
        <div className="flex items-center gap-2 p-3 bg-stone-900/95 overflow-x-auto">
          {hotel.gallery.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActivePhotoIdx(idx)}
              className={`relative w-16 h-12 rounded-xl overflow-hidden shrink-0 border-2 transition-all cursor-pointer ${
                activePhotoIdx === idx ? 'border-[#B8863B] scale-105' : 'border-transparent opacity-60'
              }`}
            >
              <img src={img} alt="" className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-stone-200 mb-6 bg-stone-100 p-1 rounded-2xl">
        <button
          onClick={() => setActiveTab('rooms')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'rooms'
              ? 'bg-[#173B27] text-stone-50 shadow-sm'
              : 'text-stone-600 hover:text-[#173B27]'
          }`}
        >
          Rooms & 360° Tours ({hotel.rooms.length})
        </button>
        <button
          onClick={() => setActiveTab('amenities')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'amenities'
              ? 'bg-[#173B27] text-stone-50 shadow-sm'
              : 'text-stone-600 hover:text-[#173B27]'
          }`}
        >
          Hotel Amenities & Power
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === 'reviews'
              ? 'bg-[#173B27] text-stone-50 shadow-sm'
              : 'text-stone-600 hover:text-[#173B27]'
          }`}
        >
          Guest Reviews ({hotel.reviewCount})
        </button>
      </div>

      {/* TAB 1: ROOMS & 360 PANORAMA */}
      {activeTab === 'rooms' && (
        <div className="space-y-6">
          {/* Room Selector Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            {hotel.rooms.map((room) => (
              <button
                key={room.id}
                onClick={() => setSelectedRoomId(room.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  selectedRoom.id === room.id
                    ? 'bg-[#173B27] text-white shadow-md'
                    : 'bg-stone-200/80 text-stone-700 hover:bg-stone-300'
                }`}
              >
                <span>{room.name}</span>
                <span className={`ml-2 font-mono ${selectedRoom.id === room.id ? 'text-[#E3BA73]' : 'text-[#8A6124]'}`}>
                  {formatNaira(room.pricePerNight)}
                </span>
              </button>
            ))}
          </div>

          {/* Active Room Card */}
          <div className="bg-white rounded-3xl p-5 sm:p-6 border border-stone-200 shadow-sm space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                  {selectedRoom.type.replace('_', ' ')}
                </span>
                <h2 className="text-xl sm:text-2xl font-bold text-stone-900 mt-1">
                  {selectedRoom.name}
                </h2>
                <div className="flex items-center gap-3 text-xs text-stone-600 mt-1 font-medium">
                  <span className="flex items-center gap-1">
                    <Bed className="w-4 h-4 text-emerald-700" />
                    {selectedRoom.bedSize}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <Users className="w-4 h-4 text-emerald-700" />
                    Max {selectedRoom.maxGuests} Guests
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

            {/* 360° Panorama Interactive Section (Lazy-Loaded for Data Efficiency) */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-bold text-sm text-stone-900 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-emerald-700" />
                  <span>Interactive 360° Room Viewer</span>
                </h3>
                <span className="text-[11px] text-stone-500 font-medium">
                  Google Street View Style Drag
                </span>
              </div>
              <PanoramaViewer
                imageUrl={selectedRoom.panorama360.imageUrl}
                roomName={selectedRoom.name}
                lowDataMode={lowDataMode}
              />
            </div>

            {/* Room Appliances & Features */}
            <div>
              <h3 className="font-bold text-sm text-stone-900 mb-3">
                Room Appliances & In-Room Comforts
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {selectedRoom.appliances.map((appliance, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-stone-50 p-2.5 rounded-xl border border-stone-200 text-xs text-stone-800 font-medium"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                    <span className="truncate">{appliance}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Real-time Room Availability Calendar */}
            <div className="bg-stone-50 rounded-2xl p-4 border border-stone-200">
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-xs text-stone-800 flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-emerald-700" />
                  <span>Real-Time Availability Calendar</span>
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                  {selectedRoom.totalInventory} Units Available
                </span>
              </div>
              <p className="text-xs text-stone-600 mb-2">
                Rooms are instantly locked for 10 minutes when you proceed to checkout to prevent double-booking.
              </p>
              <div className="flex items-center gap-2 text-xs font-medium">
                <span className="flex items-center gap-1 text-emerald-700">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Open for Booking
                </span>
                <span className="flex items-center gap-1 text-stone-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-stone-400" /> Booked / Held
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: AMENITIES & POWER */}
      {activeTab === 'amenities' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6">
          <div>
            <h3 className="text-lg font-bold text-stone-900 mb-2">
              About {hotel.name}
            </h3>
            <p className="text-sm text-stone-700 leading-relaxed">
              {hotel.description}
            </p>
          </div>

          <div>
            <h4 className="font-bold text-sm text-stone-900 mb-3">
              Essential Hotel Amenities (Lafia Standards)
            </h4>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-200 flex items-center gap-3">
                <Zap className="w-5 h-5 text-emerald-700" />
                <div>
                  <p className="text-xs font-bold text-stone-900">24/7 Generator Power</p>
                  <p className="text-[10px] text-stone-600">Dual heavy generator backup</p>
                </div>
              </div>

              {hotel.amenities.solarBackup && (
                <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center gap-3">
                  <Sparkles className="w-5 h-5 text-amber-700" />
                  <div>
                    <p className="text-xs font-bold text-stone-900">Solar Inverter Backup</p>
                    <p className="text-[10px] text-stone-600">Silent uninterrupted power</p>
                  </div>
                </div>
              )}

              <div className="p-3 rounded-2xl bg-stone-100 border border-stone-200 flex items-center gap-3">
                <ShieldCheck className="w-5 h-5 text-emerald-700" />
                <div>
                  <p className="text-xs font-bold text-stone-900">24/7 Uniformed Security</p>
                  <p className="text-[10px] text-stone-600">Gated perimeter & CCTV</p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-stone-100 border border-stone-200 flex items-center gap-3">
                <Wifi className="w-5 h-5 text-emerald-700" />
                <div>
                  <p className="text-xs font-bold text-stone-900">High-Speed Wi-Fi</p>
                  <p className="text-[10px] text-stone-600">Fiber connection throughout</p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-stone-100 border border-stone-200 flex items-center gap-3">
                <Car className="w-5 h-5 text-emerald-700" />
                <div>
                  <p className="text-xs font-bold text-stone-900">Secured Parking</p>
                  <p className="text-[10px] text-stone-600">Free parking inside compound</p>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-stone-100 border border-stone-200 flex items-center gap-3">
                <Utensils className="w-5 h-5 text-emerald-700" />
                <div>
                  <p className="text-xs font-bold text-stone-900">On-site Restaurant</p>
                  <p className="text-[10px] text-stone-600">Local & continental cuisine</p>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-stone-200 pt-4 flex items-center justify-between text-xs text-stone-600">
            <span>Hotel Contact Desk: <b>{hotel.contactPhone}</b></span>
            <span>Landmark: <b>{hotel.location.landmark}</b></span>
          </div>
        </div>
      )}

      {/* TAB 3: REVIEWS & RATINGS */}
      {activeTab === 'reviews' && (
        <div className="bg-white rounded-3xl p-6 border border-stone-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-3xl font-black text-stone-900 font-serif">
                  {hotel.rating}
                </span>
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
            </div>

            {/* Review Button Guard: Only guests with completed stay can review (Requirement 8) */}
            <div>
              {hasCompletedStay ? (
                <button
                  onClick={() => setShowReviewModal(true)}
                  className="px-4 py-2.5 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-stone-50 font-bold text-xs flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Write Verified Review</span>
                </button>
              ) : (
                <div className="text-right">
                  <span className="text-xs font-semibold text-stone-500 block">
                    Verified Reviews Only
                  </span>
                  <span className="text-[11px] text-stone-400">
                    Complete a stay to leave a review
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Sample Verified Reviews */}
          <div className="space-y-4">
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-stone-900">Dr. Amina Danladi</span>
                  <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                    Verified Stay
                  </span>
                </div>
                <div className="flex items-center text-[#B8863B]">
                  <Star className="w-3.5 h-3.5 fill-[#B8863B]" />
                  <span className="text-xs font-bold ml-1 text-stone-900">5.0</span>
                </div>
              </div>
              <p className="text-xs text-stone-700">
                "The power did not blink once throughout my 3-day conference in Lafia. The AC was ice cold, and the 360 preview on Palmnests showed me exactly what the room looked like before I arrived."
              </p>
              <div className="flex gap-1.5 flex-wrap">
                <span className="text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded-md font-medium">
                  #24/7 Power
                </span>
                <span className="text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded-md font-medium">
                  #Clean Room
                </span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-bold text-xs text-stone-900">Kayode Babatunde</span>
                  <span className="ml-2 text-[10px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold">
                    Verified Stay
                  </span>
                </div>
                <div className="flex items-center text-[#B8863B]">
                  <Star className="w-3.5 h-3.5 fill-[#B8863B]" />
                  <span className="text-xs font-bold ml-1 text-stone-900">4.8</span>
                </div>
              </div>
              <p className="text-xs text-stone-700">
                "Used the 1-hour secure hold option while traveling from Akwanga. Reached Lafia in 45 mins, gave front desk my booking code, and got my key instantly. Very seamless."
              </p>
              <div className="flex gap-1.5 flex-wrap">
                <span className="text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded-md font-medium">
                  #Tight Security
                </span>
                <span className="text-[10px] bg-stone-200 text-stone-700 px-2 py-0.5 rounded-md font-medium">
                  #Courteous Staff
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review Submission Modal */}
      {showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-2xl">
            <h3 className="text-lg font-bold text-stone-900 mb-1">
              Rate Your Stay at {hotel.name}
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Your feedback helps future guests visiting Lafia.
            </p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              {/* Star Rating Select */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Overall Rating
                </label>
                <div className="flex items-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setReviewRating(star)}
                      className="p-1 cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star
                        className={`w-7 h-7 ${
                          star <= reviewRating
                            ? 'fill-[#B8863B] text-[#B8863B]'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-stone-800 ml-2">
                    {reviewRating} of 5 Stars
                  </span>
                </div>
              </div>

              {/* Tag choices */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1.5">
                  Highlight Key Aspects
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {availableTags.map((tag) => (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`text-xs px-2.5 py-1 rounded-full border transition-all cursor-pointer ${
                        reviewTags.includes(tag)
                          ? 'bg-[#173B27] text-white border-[#173B27] font-bold'
                          : 'bg-stone-100 text-stone-700 border-stone-300 hover:bg-stone-200'
                      }`}
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              {/* Comments */}
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Review Details
                </label>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="Share details about the bed, power, Wi-Fi speed, and front desk service..."
                  className="w-full p-3 rounded-xl border border-stone-300 text-xs text-stone-900 outline-none focus:border-[#173B27]"
                  required
                />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowReviewModal(false)}
                  className="flex-1 py-2.5 rounded-xl border border-stone-300 hover:bg-stone-100 text-stone-800 font-bold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-stone-50 font-bold text-xs shadow-md"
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
