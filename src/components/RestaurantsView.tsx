import React, { useState } from 'react';
import { Restaurant, MenuItem, Review, User } from '../types';
import { formatNaira } from '../utils/bookingRules';
import {
  Utensils,
  Star,
  Clock,
  MapPin,
  Phone,
  Flame,
  Search,
  Filter,
  CheckCircle2,
  ChevronDown,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

interface RestaurantsViewProps {
  restaurants: Restaurant[];
  currentUser: User;
  lowDataMode: boolean;
  onAddReview: (review: Omit<Review, 'id' | 'date'>) => void;
}

export const RestaurantsView: React.FC<RestaurantsViewProps> = ({
  restaurants,
  currentUser,
  lowDataMode,
  onAddReview,
}) => {
  const [selectedRestId, setSelectedRestId] = useState<string | null>(null);
  const [priceFilter, setPriceFilter] = useState<string>('all');
  const [minRating, setMinRating] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // Review modal
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  // Filter restaurants
  const filteredRestaurants = restaurants.filter((r) => {
    if (priceFilter !== 'all' && r.priceRange !== priceFilter) return false;
    if (r.rating < minRating) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = r.name.toLowerCase().includes(q);
      const matchCuisine = r.cuisine.toLowerCase().includes(q);
      const matchArea = r.area.toLowerCase().includes(q);
      if (!matchName && !matchCuisine && !matchArea) return false;
    }
    return true;
  });

  const activeRestaurant = restaurants.find((r) => r.id === selectedRestId);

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
      tags: ['Lafia Foodie', 'Fresh Food'],
      verifiedStay: false,
    });
    setReviewComment('');
    setShowReviewModal(false);
    alert('Thank you! Your dining review was posted.');
  };

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-12 animate-in fade-in">
      {/* Hero Header */}
      <div className="mb-6">
        <span className="text-xs uppercase tracking-wider font-extrabold text-emerald-800 bg-emerald-100/70 px-3 py-1 rounded-full border border-emerald-300">
          Lafia Dining & Street Food Guide
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif mt-2">
          Eat Like a Royal in Lafia
        </h1>
        <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-xl">
          From famous roadside wood-fired suya along Shendam Road to fresh catfish pepper soup in Bukan Sidi and continental hotel buffets.
        </p>
      </div>

      {/* Search & Filters Strip */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm mb-6 space-y-3">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by food type, suya, pepper soup, or area..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-300 text-xs font-medium text-stone-900 outline-none focus:border-emerald-700"
            />
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
          </div>

          <div className="flex items-center gap-2">
            {/* Price filter pills */}
            <div className="flex items-center gap-1 bg-stone-100 p-1 rounded-xl text-xs font-semibold">
              <span className="text-[11px] text-stone-500 px-2">Price:</span>
              {(['all', '₦', '₦₦', '₦₦₦'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setPriceFilter(p)}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    priceFilter === p
                      ? 'bg-emerald-800 text-white shadow-sm'
                      : 'text-stone-700 hover:text-stone-900'
                  }`}
                >
                  {p === 'all' ? 'All' : p}
                </button>
              ))}
            </div>

            {/* Min Rating select */}
            <select
              value={minRating}
              onChange={(e) => setMinRating(Number(e.target.value))}
              className="px-3 py-2 rounded-xl border border-stone-300 text-xs font-semibold bg-stone-50 outline-none focus:border-emerald-700"
            >
              <option value={0}>All Ratings</option>
              <option value={4.0}>★ 4.0 & above</option>
              <option value={4.5}>★ 4.5 & above</option>
              <option value={4.8}>★ 4.8 Top Rated</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Restaurants */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredRestaurants.map((rest) => (
          <div
            key={rest.id}
            className="bg-white rounded-3xl overflow-hidden border border-stone-200 shadow-sm hover:shadow-md transition-all flex flex-col"
          >
            {/* Restaurant Cover Image */}
            <div className="relative h-48 w-full">
              <img
                src={rest.featuredImage}
                alt={rest.name}
                className="w-full h-full object-cover"
                loading={lowDataMode ? 'lazy' : 'eager'}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
              <div className="absolute top-3 left-3 flex gap-2">
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-900/80 backdrop-blur-md text-emerald-200 border border-emerald-500/30">
                  {rest.cuisine}
                </span>
                <span className="px-2 py-1 rounded-full text-[11px] font-bold bg-stone-900/80 backdrop-blur-md text-amber-300 font-mono">
                  {rest.priceRange}
                </span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white flex items-end justify-between">
                <div>
                  <h3 className="font-bold text-lg text-white font-serif">{rest.name}</h3>
                  <p className="text-xs text-stone-300 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{rest.area}, Lafia</span>
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-amber-400 text-stone-950">
                  <Star className="w-3.5 h-3.5 fill-stone-950" />
                  <span>{rest.rating}</span>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-stone-600 line-clamp-2 mb-3">
                  {rest.description}
                </p>

                <div className="flex items-center justify-between text-xs text-stone-500 border-y border-stone-100 py-2.5 mb-4">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{rest.openingHours}</span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Phone className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{rest.phone}</span>
                  </span>
                </div>

                {/* Popular Menu Highlights */}
                <div>
                  <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 block mb-2">
                    Popular Dishes & Prices
                  </span>
                  <div className="space-y-1.5">
                    {rest.menu.slice(0, 3).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-200/70 text-xs"
                      >
                        <div className="flex items-center gap-1.5 truncate">
                          {item.isPopular && (
                            <Flame className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          )}
                          <span className="font-medium text-stone-900 truncate">{item.name}</span>
                        </div>
                        <span className="font-mono font-bold text-emerald-900 ml-2 shrink-0">
                          {formatNaira(item.price)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action buttons */}
              <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                <button
                  onClick={() => {
                    setSelectedRestId(rest.id);
                  }}
                  className="text-xs font-bold text-emerald-800 hover:text-emerald-950 flex items-center gap-1 cursor-pointer"
                >
                  <span>Full Food Menu ({rest.menu.length} items)</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setSelectedRestId(rest.id);
                    setShowReviewModal(true);
                  }}
                  className="px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-bold transition-colors cursor-pointer"
                >
                  Rate Spot
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Full Menu Modal */}
      {selectedRestId && activeRestaurant && !showReviewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[85vh] flex flex-col border border-stone-200 shadow-2xl overflow-hidden">
            <div className="p-4 bg-emerald-800 text-stone-50 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base">{activeRestaurant.name}</h3>
                <p className="text-xs text-emerald-200">{activeRestaurant.cuisine} • {activeRestaurant.area}</p>
              </div>
              <button
                onClick={() => setSelectedRestId(null)}
                className="p-1 rounded-full text-emerald-200 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="p-5 overflow-y-auto space-y-4 flex-1">
              <div className="space-y-3">
                {activeRestaurant.menu.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-stone-50 border border-stone-200 flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-xs text-stone-900">{item.name}</span>
                        {item.isPopular && (
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-100 text-amber-800 font-bold">
                            Popular
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-stone-600 mt-0.5">{item.description}</p>
                    </div>
                    <span className="font-mono font-black text-sm text-emerald-900 shrink-0">
                      {formatNaira(item.price)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 border-t border-stone-200 bg-stone-50 flex items-center justify-between">
              <span className="text-xs text-stone-600">
                Call to order/reserve table: <b>{activeRestaurant.phone}</b>
              </span>
              <button
                onClick={() => setSelectedRestId(null)}
                className="px-4 py-2 rounded-xl bg-stone-200 hover:bg-stone-300 text-stone-800 font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review Restaurant Modal */}
      {showReviewModal && activeRestaurant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl p-6 max-w-md w-full border border-stone-200 shadow-2xl">
            <h3 className="text-lg font-bold text-stone-900 mb-1">
              Review {activeRestaurant.name}
            </h3>
            <p className="text-xs text-stone-500 mb-4">
              Share your dining experience in Lafia with fellow foodies.
            </p>

            <form onSubmit={handleRestaurantReview} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Food & Service Rating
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
                            ? 'fill-amber-400 text-amber-500'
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

              <div>
                <label className="block text-xs font-bold text-stone-700 mb-1">
                  Your Food Review
                </label>
                <textarea
                  rows={3}
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  placeholder="How was the suya spice, catfish freshness, portion size, and waiting time?"
                  className="w-full p-3 rounded-xl border border-stone-300 text-xs text-stone-900 outline-none focus:border-emerald-700"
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
                  className="flex-1 py-2.5 rounded-xl bg-emerald-800 hover:bg-emerald-700 text-stone-50 font-bold text-xs shadow-md"
                >
                  Submit Dining Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
