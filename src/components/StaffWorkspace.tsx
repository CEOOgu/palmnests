import React, { useState } from 'react';
import { usePalmnests } from '../store/PalmnestsStore';
import { ConciergeOrderStatus, StaffPermission } from '../types';
import { calculateCommission, formatNaira } from '../utils/bookingRules';
import {
  Briefcase,
  ShoppingBag,
  Box,
  CheckCircle2,
  Megaphone,
  DollarSign,
  Lock,
  Send,
} from 'lucide-react';

const ORDER_STATUSES: ConciergeOrderStatus[] = [
  'Pending',
  'Purchasing',
  'Out for Delivery',
  'Delivered',
];

export const StaffWorkspace: React.FC = () => {
  const store = usePalmnests();
  // Resolve active staff record (fallback to first staff member if accessed directly via /staff)
  const activeWorker =
    store.currentUser.role === 'staff'
      ? store.currentUser
      : store.users.find((u) => u.role === 'staff') || store.currentUser;

  const perms: StaffPermission[] = activeWorker.permissions || [];
  const hasPerm = (p: StaffPermission) =>
    store.currentUser.role === 'super_admin' || perms.includes(p);

  const [selectedHotelId, setSelectedHotelId] = useState(store.hotels[0]?.id || '');
  const selectedHotel = store.hotels.find((h) => h.id === selectedHotelId) || store.hotels[0];
  const [selectedRoomId, setSelectedRoomId] = useState(selectedHotel?.rooms[0]?.id || '');
  const selectedRoom =
    selectedHotel?.rooms.find((r) => r.id === selectedRoomId) || selectedHotel?.rooms[0];
  const [newPanoUrl, setNewPanoUrl] = useState('');
  const [savedMsg, setSavedMsg] = useState('');

  const totalCommissions = store.bookings
    .filter((b) => b.status !== 'cancelled' && b.status !== 'refunded')
    .reduce(
      (s, b) =>
        s + calculateCommission(b.totalAmount, store.settings.commissionRate).commissionAmount,
      0
    );

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-6 animate-in fade-in">
      {/* Staff Banner */}
      <div className="bg-gradient-to-br from-[#173B27] to-[#0f291b] text-white rounded-3xl p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#B8863B] text-white">
            <Briefcase className="w-3.5 h-3.5" />
            <span>Palmnests Platform Staff Workspace (/staff)</span>
          </span>
          <h1 className="text-2xl font-black font-serif mt-2">{activeWorker.name}</h1>
          <p className="text-xs text-stone-200 mt-1">
            Modules below dynamically adapt to the granular permissions assigned by Super Admin.
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5 max-w-xs justify-end">
          {perms.length === 0 ? (
            <span className="text-xs bg-white/10 px-3 py-1.5 rounded-xl">No active permissions</span>
          ) : (
            perms.map((p) => (
              <span
                key={p}
                className="text-[10px] font-bold px-2.5 py-1 rounded-full bg-white/15 text-[#E3BA73]"
              >
                {p.replace(/_/g, ' ')}
              </span>
            ))
          )}
        </div>
      </div>

      {/* MODULE 1: CONCIERGE FULFILLMENT QUEUE */}
      {hasPerm('manage_concierge_orders') && (
        <section className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4">
          <h2 className="text-lg font-black font-serif text-[#173B27] flex items-center gap-2">
            <ShoppingBag className="w-5 h-5 text-[#B8863B]" />
            <span>Concierge Order Fulfillment Queue ({store.conciergeOrders.length})</span>
          </h2>
          <div className="space-y-3 text-xs">
            {store.conciergeOrders.map((ord) => (
              <div
                key={ord.id}
                className="p-4 rounded-2xl bg-[#F9F7F1] border border-stone-200 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-black text-[#173B27]">{ord.orderCode}</span>
                    <span className="ml-2 font-bold text-stone-900">{ord.vendorName}</span>
                    <p className="text-stone-600 mt-0.5">
                      Guest: <b>{ord.guestName}</b> • {ord.deliveryLocation}{' '}
                      {ord.roomNumber ? `(${ord.roomNumber})` : ''}
                    </p>
                  </div>
                  <span className="font-mono font-black text-[#173B27]">
                    {formatNaira(ord.totalAmount)}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {ORDER_STATUSES.map((st) => (
                    <button
                      key={st}
                      onClick={() => store.updateConciergeOrderStatus(ord.id, st)}
                      className={`px-3 py-1.5 rounded-xl font-bold cursor-pointer ${
                        ord.status === st
                          ? 'bg-[#173B27] text-white'
                          : 'bg-white border border-stone-200 text-stone-600 hover:bg-stone-100'
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* MODULE 2: UPLOAD & EDIT 3D MEDIA */}
      {hasPerm('upload_3d_media') && selectedHotel && selectedRoom && (
        <section className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-4 text-xs">
          <h2 className="text-lg font-black font-serif text-[#173B27] flex items-center gap-2">
            <Box className="w-5 h-5 text-[#B8863B]" />
            <span>3D Room Media &amp; Panorama Uploader</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={selectedHotel.id}
              onChange={(e) => {
                setSelectedHotelId(e.target.value);
                const h = store.hotels.find((x) => x.id === e.target.value);
                if (h?.rooms[0]) setSelectedRoomId(h.rooms[0].id);
              }}
              className="px-3 py-2.5 rounded-xl border border-stone-300 bg-white font-semibold"
            >
              {store.hotels.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
            <select
              value={selectedRoom.id}
              onChange={(e) => setSelectedRoomId(e.target.value)}
              className="px-3 py-2.5 rounded-xl border border-stone-300 bg-white font-semibold"
            >
              {selectedHotel.rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="url"
              value={newPanoUrl}
              onChange={(e) => setNewPanoUrl(e.target.value)}
              placeholder="Paste new 360° panorama image URL..."
              className="flex-1 px-3 py-2.5 rounded-xl border border-stone-300"
            />
            <button
              onClick={() => {
                if (!newPanoUrl.trim()) return;
                store.updateRoom(selectedHotel.id, selectedRoom.id, {
                  panorama360: { ...selectedRoom.panorama360, imageUrl: newPanoUrl.trim() },
                });
                setSavedMsg(`3D panorama updated for ${selectedRoom.name}`);
                setNewPanoUrl('');
                setTimeout(() => setSavedMsg(''), 3000);
              }}
              className="px-5 py-2.5 rounded-xl bg-[#173B27] text-white font-bold cursor-pointer"
            >
              Upload 3D Panorama
            </button>
          </div>
          {savedMsg && <p className="font-bold text-emerald-700">{savedMsg}</p>}
        </section>
      )}

      {/* MODULE 3: APPROVE LISTINGS */}
      {hasPerm('approve_listings') && (
        <section className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-3 text-xs">
          <h2 className="text-lg font-black font-serif text-[#173B27] flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#B8863B]" />
            <span>Listing Approvals Queue</span>
          </h2>
          {store.hotels.filter((h) => h.status === 'pending').length === 0 ? (
            <p className="text-stone-500">All partner hotels are currently approved and live.</p>
          ) : (
            store.hotels
              .filter((h) => h.status === 'pending')
              .map((h) => (
                <div
                  key={h.id}
                  className="p-3.5 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between"
                >
                  <div>
                    <p className="font-bold text-stone-900">{h.name}</p>
                    <p className="text-stone-500">{h.area}</p>
                  </div>
                  <button
                    onClick={() => store.approveHotel(h.id)}
                    className="px-3.5 py-2 rounded-xl bg-[#173B27] text-white font-bold cursor-pointer"
                  >
                    Approve Hotel
                  </button>
                </div>
              ))
          )}
        </section>
      )}

      {/* MODULE 4: MANAGE ADVERTS */}
      {hasPerm('manage_adverts') && (
        <section className="bg-white rounded-3xl p-6 border border-stone-200 shadow-xs space-y-3 text-xs">
          <h2 className="text-lg font-black font-serif text-[#173B27] flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-[#B8863B]" />
            <span>Sponsored Ad Campaigns</span>
          </h2>
          {store.adCampaigns.map((c) => (
            <div
              key={c.id}
              className="p-3.5 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-bold text-stone-900">{c.title}</p>
                <p className="text-stone-500">
                  {c.vendorName} • {c.window}
                </p>
              </div>
              <button
                onClick={() => store.dispatchAdCampaignNow(c.id)}
                className="px-3 py-1.5 rounded-xl bg-[#B8863B] text-white font-bold flex items-center gap-1 cursor-pointer"
              >
                <Send className="w-3 h-3" /> Send
              </button>
            </div>
          ))}
        </section>
      )}

      {/* MODULE 5: VIEW COMMISSIONS */}
      {hasPerm('view_commissions') && (
        <section className="bg-white rounded-3xl p-6 border border-[#B8863B]/40 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-xs font-bold uppercase text-[#8A6124]">
              Platform Commissions Summary
            </span>
            <p className="text-2xl font-black font-mono text-[#173B27] mt-1">
              {formatNaira(totalCommissions)}
            </p>
          </div>
          <DollarSign className="w-8 h-8 text-[#B8863B]" />
        </section>
      )}

      {/* Locked Modules Indicator */}
      {perms.length < 5 && store.currentUser.role !== 'super_admin' && (
        <div className="p-4 rounded-2xl bg-stone-100 border border-stone-200 text-xs text-stone-600 flex items-center gap-2">
          <Lock className="w-4 h-4 text-stone-500 shrink-0" />
          <span>
            Unassigned modules are hidden by Super Admin RBAC policy. Super Admin can toggle your permissions live from <b>/admin → Staff</b>.
          </span>
        </div>
      )}
    </div>
  );
};
