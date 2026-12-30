import React, { useState } from 'react';
import { Restaurant, Review, User, ConciergeOrderItem } from '../types';
import { formatNaira, sortSponsoredFirst } from '../utils/bookingRules';
import {
  Star,
  Clock,
  MapPin,
  Phone,
  Flame,
  Search,
  Crown,
  ShoppingBag,
  Plus,
  Minus,
  CheckCircle2,
  X,
  Bike,
} from 'lucide-react';

interface RestaurantsViewProps {
  restaurants: Restaurant[];
  currentUser: User;
  lowDataMode: boolean;
  onAddReview: (review: Omit<Review, 'id' | 'date'>) => void;
  onSubmitConciergeOrder: (params: {
    sourceType: 'restaurant';
    vendorId: string;
    vendorName: string;
    guestUserId: string;
    guestName: string;
    guestPhone: string;
    deliveryLocation: string;
    roomNumber?: string;
    items: ConciergeOrderItem[];
    subtotal: number;
    conciergeFee: number;
    totalAmount: number;
    notes?: string;
  }) => { orderCode: string };
}

export const RestaurantsView: React.FC<RestaurantsViewProps> = ({
  restaurants,
  currentUser,
  lowDataMode,
  onAddReview,
  onSubmitConciergeOrder,
}) => {
  const [selectedRestId, setSelectedRestId] = useState<string | null>(null);
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Concierge Cart state
  const [cart, setCart] = useState<Record<string, number>>({});
  const [deliveryLocation, setDeliveryLocation] = useState("Ta'al Conference Hotel & Suites");
  const [roomNumber, setRoomNumber] = useState('Room 204');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderSuccessCode, setOrderSuccessCode] = useState<string | null>(null);

  // Review modal
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  const filteredRestaurants = sortSponsoredFirst(
    restaurants.filter((r) => {
      if (r.status !== 'approved') return false;
      if (priceFilter !== 'all' && r.priceRange !== priceFilter) return false;
      if (r.rating < minRating) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        if (
          !r.name.toLowerCase().includes(q) &&
          !r.cuisine.toLowerCase().includes(q) &&
          !r.area.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    }),
    (a, b) => b.rating - a.rating
  );

  const activeRestaurant = restaurants.find((r) => r.id === selectedRestId);

  const updateQty = (itemId: string, delta: number) => {
    setCart((prev) => {
      const next = (prev[itemId] || 0) + delta;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: next };
    });
  };

  const cartItems: ConciergeOrderItem[] = activeRestaurant
    ? activeRestaurant.menu
        .filter((m) => (cart[m.id] || 0) > 0)
        .map((m) => ({ id: m.id, name: m.name, price: m.price, qty: cart[m.id] }))
    : [];

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const conciergeFee = cartItems.length > 0 ? 1000 : 0;

  const handlePlaceConciergeOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRestaurant || cartItems.length === 0) return;
    const created = onSubmitConciergeOrder({
      sourceType: 'restaurant',
      vendorId: activeRestaurant.id,
      vendorName: activeRestaurant.name,
      guestUserId: currentUser.id,
      guestName: currentUser.name,
      guestPhone: currentUser.phone,
      deliveryLocation,
      roomNumber,
      items: cartItems,
      subtotal,
      conciergeFee,
      totalAmount: subtotal + conciergeFee,
      notes: orderNotes,
    });
    setOrderSuccessCode(created.orderCode);
    setCart({});
    setOrderNotes('');
  };

  const handleRestaurantReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeRestaurant || !reviewComment.trim()) return;
    onAddReview({
      targetId: activeRestaurant.id,
      targetType: 'restaurant',
      userId: currentUser.id,
      userName: currentUser.name,
      rating: reviewRating,
      comment: reviewComment,
      tags: ['Verified Diner', 'Fresh Food'],
      verifiedStay: false,
    });
    setReviewComment('');
    setShowReviewModal(false);
  };

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-12 animate-in fade-in">
      {/* Hero Header */}
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-extrabold text-white bg-[#B8863B] px-3 py-1 rounded-full shadow-xs">
            Free Dining Directory & Concierge Delivery
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif mt-2">
            Curated Dining & Local Flavors
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-xl">
            Browse top restaurants free of charge and order straight to your hotel suite or address via Palmnests Concierge.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#173B27] bg-white px-3 py-2 rounded-xl border border-stone-200 shadow-2xs self-start">
          <Bike className="w-4 h-4 text-[#B8863B]" />
          <span>25–40 min Concierge Dispatch</span>
        </span>
      </div>

      {/* Search & Filters */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm mb-6">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurants, suya, catfish pepper soup, or area..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-300 text-xs font-medium text-stone-900 outline-none focus:border-[#173B27]"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-[#F9F7F1] p-1 rounded-xl text-xs font-semibold border border-stone-200">
              {(['all', '₦', '₦₦', '₦₦₦'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriceFilter(p)}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    priceFilter === p
                      ? 'bg-[#173B27] text-white shadow-sm'
                      : 'text-stone-700 hover:text-[#173B27]'
                  }`}
                >
                  {p === 'all' ? 'All' : p}
                </button>
              ))}
            </div>

            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50 outline-none focus:border-[#173B27]"
            >
              <option value={0}>All Ratings</option>
              <option value={4.0}>★ 4.0 & above</option>
              <option value={4.5}>★ 4.5 & above</option>
              <option value={4.8}>★ 4.8 Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Restaurants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredRestaurants.map((rest) => (
          <div
            key={rest.id}
            className={`bg-white rounded-3xl overflow-hidden border shadow-sm hover:shadow-md transition-all flex flex-col ${
              rest.isSponsored
                ? 'border-[#B8863B]/60 ring-1 ring-[#B8863B]/20'
                : 'border-stone-200'
            }`}
          >
            <div className="relative h-48 w-full">
              <img
                src={rest.featuredImage}
                alt={rest.name}
                className="w-full h-full object-cover"
                loading={lowDataMode ? 'lazy' : 'eager'}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                {rest.isSponsored && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#B8863B] text-white shadow">
                    <Crown className="w-3 h-3" /> Featured
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#173B27]/90 text-stone-100 border border-white/15">
                  {rest.cuisine}
                </span>
                <span className="px-2 py-1 rounded-full text-[11px] font-bold bg-stone-900/80 text-[#E3BA73] font-mono">
                  {rest.priceRange}
                </span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white flex items-end justify-between">
                <div>
                  <h3 className="font-bold text-lg text-white font-serif">{rest.name}</h3>
                  <p className="text-xs text-stone-300 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#D8AD64]" />
                    <span>{rest.area}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-white text-stone-900 shadow-xs">
                  <Star className="w-3.5 h-3.5 fill-[#B8863B] text-[#B8863B]" />
                  <span>{rest.rating}</span>
                </div>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-stone-600 line-clamp-2 mb-3">{rest.description}</p>
                <div className="flex items-center justify-between text-xs text-stone-500 border-y border-stone-100 py-2 mb-3">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#173B27]" />
                    <span>{rest.openingHours}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-[#173B27]" />
                    <span>{rest.phone}</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  {rest.menu.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-200/70 text-xs"
                    >
                      <div className="flex items-center gap-1.5 truncate">
                        {item.isPopular && <Flame className="w-3.5 h-3.5 text-[#B8863B] shrink-0" />}
                        <span className="font-medium text-stone-900 truncate">{item.name}</span>
                      </div>
                      <span className="font-mono font-bold text-[#173B27] ml-2 shrink-0">
                        {formatNaira(item.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    setSelectedRestId(rest.id);
                    setCart({});
                    setOrderSuccessCode(null);
                  }}
                  className="flex-1 py-2.5 px-3 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Menu & Concierge Order</span>
                </button>
                <button
                  onClick={() => {
                    setSelectedRestId(rest.id);
                    setShowReviewModal(true);
                  }}
                  className="px-3 py-2.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold cursor-pointer"
                >
                  Rate
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Menu & Concierge Food Order Modal */}
      {selectedRestId && activeRestaurant && !showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col border border-stone-200 shadow-2xl overflow-hidden">
            <div className="p-4 bg-[#173B27] text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-base font-serif">{activeRestaurant.name}</h3>
                <p className="text-xs text-stone-200">
                  Palmnests Concierge Order • {activeRestaurant.area}
                </p>
              </div>
              <button
                onClick={() => setSelectedRestId(null)}
                aria-label="Close restaurant menu"
                className="p-1.5 rounded-full text-stone-200 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {orderSuccessCode ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#173B27] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-black font-serif text-stone-900">
                  Concierge Order Dispatched!
                </h4>
                <p className="text-xs text-stone-600 max-w-xs mx-auto">
                  Order <b className="font-mono text-[#173B27]">{orderSuccessCode}</b> is now live in the Palmnests Staff & Super Admin Fulfillment Queue. Track live status in your Profile tab.
                </p>
                <button
                  onClick={() => {
                    setOrderSuccessCode(null);
                    setSelectedRestId(null);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#173B27] text-white text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handlePlaceConciergeOrder} className="flex flex-col flex-1 overflow-hidden">
                <div className="p-5 overflow-y-auto space-y-3 flex-1">
                  {activeRestaurant.menu.map((item) => {
                    const qty = cart[item.id] || 0;
                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between gap-3"
                      >
                        <div className="flex-1 min-w-0">
                          <span className="font-bold text-xs text-stone-900 block">{item.name}</span>
                          <p className="text-[11px] text-stone-600 line-clamp-2 mt-0.5">
                            {item.description}
                          </p>
                          <span className="font-mono font-black text-xs text-[#173B27] mt-1 inline-block">
                            {formatNaira(item.price)}
                          </span>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {qty > 0 && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateQty(item.id, -1)}
                                aria-label={`Remove ${item.name}`}
                                className="w-7 h-7 rounded-lg bg-white border border-stone-300 flex items-center justify-center text-stone-700 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-5 text-center text-xs font-black text-stone-900">
                                {qty}
                              </span>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            aria-label={`Add ${item.name}`}
                            className="w-7 h-7 rounded-lg bg-[#173B27] text-white flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {/* Delivery Destination */}
                  <div className="pt-3 border-t border-stone-200 space-y-2.5">
                    <p className="text-xs font-bold text-[#173B27]">Delivery Destination</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={deliveryLocation}
                        onChange={(e) => setDeliveryLocation(e.target.value)}
                        placeholder="Hotel name or street address"
                        className="px-3 py-2 rounded-xl border border-stone-300 text-xs outline-none focus:border-[#173B27]"
                        required
                      />
                      <input
                        type="text"
                        value={roomNumber}
                        onChange={(e) => setRoomNumber(e.target.value)}
                        placeholder="Room number / Landmark"
                        className="px-3 py-2 rounded-xl border border-stone-300 text-xs outline-none focus:border-[#173B27]"
                      />
                    </div>
                    <input
                      type="text"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Spice level or delivery instructions (optional)"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs outline-none focus:border-[#173B27]"
                    />
                  </div>
                </div>

                <div className="p-4 border-t border-stone-200 bg-[#F9F7F1] space-y-2 shrink-0">
                  <div className="flex justify-between text-xs text-stone-600">
                    <span>Items ({cartItems.reduce((s, i) => s + i.qty, 0)}) + Concierge Runner</span>
                    <span className="font-mono font-black text-sm text-[#173B27]">
                      {formatNaira(subtotal + conciergeFee)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={cartItems.length === 0}
                    className={`w-full py-3 rounded-xl text-xs font-bold text-white shadow-md transition-all cursor-pointer ${
                      cartItems.length === 0
                        ? 'bg-stone-400 cursor-not-allowed'
                        : 'bg-[#173B27] hover:bg-[#1f4e34]'
                    }`}
                  >
                    Submit Concierge Food Order
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Review Modal */}
      {showReviewModal && activeRestaurant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-2xl">
            <h3 className="text-lg font-bold text-stone-900 mb-1">Review {activeRestaurant.name}</h3>
            <form onSubmit={handleRestaurantReview} className="space-y-4 mt-3">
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
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share your dining experience..."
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
                  Post Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
