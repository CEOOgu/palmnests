import React, { useState } from 'react';
import { ShoppingMall, User, ConciergeOrderItem } from '../types';
import { formatNaira, sortSponsoredFirst } from '../utils/bookingRules';
import {
  ShoppingBag,
  Star,
  Clock,
  MapPin,
  Search,
  Crown,
  Plus,
  Minus,
  CheckCircle2,
  X,
  Package,
} from 'lucide-react';

interface MallsViewProps {
  malls: ShoppingMall[];
  currentUser: User;
  lowDataMode: boolean;
  onSubmitConciergeOrder: (params: {
    sourceType: 'mall';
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

export const MallsView: React.FC<MallsViewProps> = ({
  malls,
  currentUser,
  lowDataMode,
  onSubmitConciergeOrder,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMallId, setActiveMallId] = useState<string | null>(null);
  const [cart, setCart] = useState<Record<string, number>>({});
  const [deliveryLocation, setDeliveryLocation] = useState("Ta'al Conference Hotel & Suites");
  const [roomNumber, setRoomNumber] = useState('Room 204');
  const [orderNotes, setOrderNotes] = useState('');
  const [orderSuccessCode, setOrderSuccessCode] = useState<string | null>(null);

  const filteredMalls = sortSponsoredFirst(
    malls.filter((m) => {
      if (m.status !== 'approved') return false;
      if (!searchQuery) return true;
      const q = searchQuery.toLowerCase();
      return (
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.area.toLowerCase().includes(q) ||
        m.items.some((i) => i.name.toLowerCase().includes(q))
      );
    }),
    (a, b) => b.rating - a.rating
  );

  const activeMall = malls.find((m) => m.id === activeMallId);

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

  const cartItems: ConciergeOrderItem[] = activeMall
    ? activeMall.items
        .filter((i) => (cart[i.id] || 0) > 0)
        .map((i) => ({ id: i.id, name: i.name, price: i.price, qty: cart[i.id] }))
    : [];

  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.qty, 0);
  const conciergeFee = cartItems.length > 0 ? 1200 : 0;

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeMall || cartItems.length === 0) return;
    const created = onSubmitConciergeOrder({
      sourceType: 'mall',
      vendorId: activeMall.id,
      vendorName: activeMall.name,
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

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-12 animate-in fade-in">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[11px] uppercase tracking-wider font-extrabold text-white bg-[#B8863B] px-3 py-1 rounded-full shadow-xs">
            Shopping Malls & Personal Runner
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif mt-2">
            Shopping Malls & Concierge Essentials
          </h1>
          <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-xl">
            Browse verified supermarkets, pharmacies, and boutiques free. Our Palmnests Concierge buys and delivers directly to your hotel suite.
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#173B27] bg-white px-3 py-2 rounded-xl border border-stone-200 shadow-2xs self-start">
          <Package className="w-4 h-4 text-[#B8863B]" />
          <span>Door-to-Suite Shopping</span>
        </span>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-3xl border border-stone-200 shadow-sm mb-6">
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search malls, chargers, bottled water, pharmacy, fashion..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-stone-300 text-xs font-medium text-stone-900 outline-none focus:border-[#173B27]"
          />
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
        </div>
      </div>

      {/* Malls Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredMalls.map((mall) => (
          <div
            key={mall.id}
            className={`bg-white rounded-3xl overflow-hidden border shadow-sm hover:shadow-md transition-all flex flex-col ${
              mall.isSponsored
                ? 'border-[#B8863B]/60 ring-1 ring-[#B8863B]/20'
                : 'border-stone-200'
            }`}
          >
            <div className="relative h-48 w-full">
              <img
                src={mall.featuredImage}
                alt={mall.name}
                className="w-full h-full object-cover"
                loading={lowDataMode ? 'lazy' : 'eager'}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
              <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                {mall.isSponsored && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#B8863B] text-white shadow">
                    <Crown className="w-3 h-3" /> Featured
                  </span>
                )}
                <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#173B27]/90 text-white border border-white/15">
                  {mall.category}
                </span>
              </div>

              <div className="absolute bottom-3 left-3 right-3 text-white flex items-end justify-between">
                <div>
                  <h3 className="font-bold text-lg font-serif">{mall.name}</h3>
                  <p className="text-xs text-stone-300 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#D8AD64]" />
                    <span>{mall.area}</span>
                  </p>
                </div>
                <div className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-white text-stone-900">
                  <Star className="w-3.5 h-3.5 fill-[#B8863B] text-[#B8863B]" />
                  <span>{mall.rating}</span>
                </div>
              </div>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
              <div>
                <p className="text-xs text-stone-600 line-clamp-2 mb-3">{mall.description}</p>
                <div className="flex items-center gap-2 text-xs text-stone-500 border-y border-stone-100 py-2 mb-3">
                  <Clock className="w-3.5 h-3.5 text-[#173B27]" />
                  <span>{mall.openingHours}</span>
                </div>
                <div className="space-y-1.5">
                  {mall.items.slice(0, 3).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-stone-50 border border-stone-200/70 text-xs"
                    >
                      <span className="font-medium text-stone-900 truncate">{item.name}</span>
                      <span className="font-mono font-bold text-[#173B27] ml-2 shrink-0">
                        {formatNaira(item.price)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => {
                  setActiveMallId(mall.id);
                  setCart({});
                  setOrderSuccessCode(null);
                }}
                className="w-full py-2.5 px-4 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
              >
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Shop & Submit Concierge Order ({mall.items.length} items)</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Mall Shopping Concierge Modal */}
      {activeMall && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/70 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col border border-stone-200 shadow-2xl overflow-hidden">
            <div className="p-4 bg-[#173B27] text-white flex items-center justify-between shrink-0">
              <div>
                <h3 className="font-bold text-base font-serif">{activeMall.name}</h3>
                <p className="text-xs text-stone-200">Palmnests Concierge Shopping Runner</p>
              </div>
              <button
                onClick={() => setActiveMallId(null)}
                aria-label="Close mall drawer"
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
                  Shopping Order Received!
                </h4>
                <p className="text-xs text-stone-600 max-w-xs mx-auto">
                  Concierge Order <b className="font-mono text-[#173B27]">{orderSuccessCode}</b> has been routed to Palmnests Staff for purchasing & delivery.
                </p>
                <button
                  onClick={() => {
                    setOrderSuccessCode(null);
                    setActiveMallId(null);
                  }}
                  className="px-6 py-2.5 rounded-xl bg-[#173B27] text-white text-xs font-bold cursor-pointer"
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitOrder} className="flex flex-col flex-1 overflow-hidden">
                <div className="p-5 overflow-y-auto space-y-3 flex-1">
                  {activeMall.items.map((item) => {
                    const qty = cart[item.id] || 0;
                    return (
                      <div
                        key={item.id}
                        className="p-3 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between gap-3"
                      >
                        <div className="flex-1 min-w-0">
                          <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A6124]">
                            {item.category}
                          </span>
                          <span className="font-bold text-xs text-stone-900 block">{item.name}</span>
                          <p className="text-[11px] text-stone-600 mt-0.5">{item.description}</p>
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
                                className="w-7 h-7 rounded-lg bg-white border border-stone-300 flex items-center justify-center cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-5 text-center text-xs font-black">{qty}</span>
                            </>
                          )}
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="w-7 h-7 rounded-lg bg-[#173B27] text-white flex items-center justify-center cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="pt-3 border-t border-stone-200 space-y-2.5">
                    <p className="text-xs font-bold text-[#173B27]">Delivery Details</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <input
                        type="text"
                        value={deliveryLocation}
                        onChange={(e) => setDeliveryLocation(e.target.value)}
                        placeholder="Hotel name or delivery address"
                        className="px-3 py-2 rounded-xl border border-stone-300 text-xs outline-none focus:border-[#173B27]"
                        required
                      />
                      <input
                        type="text"
                        value={roomNumber}
                        onChange={(e) => setRoomNumber(e.target.value)}
                        placeholder="Room / Suite number"
                        className="px-3 py-2 rounded-xl border border-stone-300 text-xs outline-none focus:border-[#173B27]"
                      />
                    </div>
                    <input
                      type="text"
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Preferred brand, shirt size, or notes (optional)"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 text-xs outline-none focus:border-[#173B27]"
                    />
                  </div>
                </div>

                <div className="p-4 border-t border-stone-200 bg-[#F9F7F1] space-y-2 shrink-0">
                  <div className="flex justify-between text-xs text-stone-600">
                    <span>Items + Concierge Runner ({formatNaira(conciergeFee)})</span>
                    <span className="font-mono font-black text-sm text-[#173B27]">
                      {formatNaira(subtotal + conciergeFee)}
                    </span>
                  </div>
                  <button
                    type="submit"
                    disabled={cartItems.length === 0}
                    className={`w-full py-3 rounded-xl text-xs font-bold text-white shadow-md cursor-pointer ${
                      cartItems.length === 0
                        ? 'bg-stone-400 cursor-not-allowed'
                        : 'bg-[#173B27] hover:bg-[#1f4e34]'
                    }`}
                  >
                    Submit Concierge Shopping Order
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
