import React, { useState } from 'react';
import { usePalmnests } from '../store/PalmnestsStore';
import { LocationArea } from '../types';
import { formatNaira } from '../utils/bookingRules';
import { Home, Plus, Eye, MessageSquare, DollarSign, Maximize, Building2 } from 'lucide-react';

export const LandlordDashboard: React.FC = () => {
  const store = usePalmnests();
  const landlordUser =
    store.currentUser.role === 'landlord'
      ? store.currentUser
      : store.users.find((u) => u.role === 'landlord') || store.currentUser;

  const myApartments = store.apartments.filter((a) => a.landlordId === landlordUser.id);
  const annualPortfolioValue = myApartments.reduce((s, a) => s + a.annualRent, 0);

  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [area, setArea] = useState<LocationArea>('GRA');
  const [bedrooms, setBedrooms] = useState(2);
  const [sizeSqm, setSizeSqm] = useState(95);
  const [monthlyRent, setMonthlyRent] = useState(320000);
  const [panoUrl, setPanoUrl] = useState(
    'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=1600&q=80'
  );

  const handleAddApartment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    store.addApartment({
      tenant_id: landlordUser.tenant_id,
      landlordId: landlordUser.id,
      landlordName: landlordUser.name,
      name: name.trim(),
      tagline: 'Verified serviced residence with 24/7 solar inverter & 360° tour',
      description: 'Modern residential apartment managed directly via Palmnests Landlord Portal.',
      area,
      address: `Plot 10, ${area} Residential Estate`,
      bedrooms,
      bathrooms: bedrooms + 1,
      sizeSqm,
      monthlyRent,
      annualRent: monthlyRent * 11,
      isSponsored: false,
      status: 'approved',
      featuredImage: panoUrl,
      photos: [panoUrl],
      panorama360Url: panoUrl,
      gadgetBrands: ['LG Dual Inverter AC', 'Hisense 55" 4K Smart TV', 'Thermocool Fridge'],
      availableFrom: 'Immediate Move-In',
    });
    setName('');
    setShowAddForm(false);
  };

  return (
    <div className="max-w-5xl mx-auto pb-16 space-y-6 animate-in fade-in">
      {/* Landlord Header */}
      <div className="bg-gradient-to-br from-[#173B27] to-[#0f291b] text-white rounded-3xl p-6 shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-[#B8863B] text-white">
            <Home className="w-3.5 h-3.5" />
            <span>Rent House Landlord Portal (/landlord)</span>
          </span>
          <h1 className="text-2xl font-black font-serif mt-2">{landlordUser.name}</h1>
          <p className="text-xs text-stone-200 mt-1">
            Manage serviced apartments, 360° virtual tour URLs, prospective tenant inquiries, and rental revenue.
          </p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2.5 rounded-xl bg-[#B8863B] hover:bg-[#9f7230] text-white font-bold text-xs flex items-center gap-1.5 shadow cursor-pointer self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          <span>Add Apartment / Rent House</span>
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-3xl p-5 border border-stone-200">
          <span className="text-[11px] font-bold uppercase text-stone-500">Listed Properties</span>
          <p className="text-2xl font-black font-mono text-[#173B27] mt-1">{myApartments.length}</p>
          <span className="text-xs text-stone-500">
            Consumer Tab:{' '}
            <b className="text-[#8A6124]">
              {store.settings.cms.apartmentsLive ? 'LIVE' : 'Coming Soon'}
            </b>
          </span>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-[#B8863B]/40">
          <span className="text-[11px] font-bold uppercase text-[#8A6124]">
            Projected Annual Rent Yield
          </span>
          <p className="text-2xl font-black font-mono text-[#173B27] mt-1">
            {formatNaira(annualPortfolioValue)}
          </p>
          <span className="text-xs text-stone-500">Across active units</span>
        </div>
        <div className="bg-white rounded-3xl p-5 border border-stone-200">
          <span className="text-[11px] font-bold uppercase text-stone-500">Tenant Inquiries</span>
          <p className="text-2xl font-black font-mono text-[#173B27] mt-1">
            {store.inquiries.length}
          </p>
          <span className="text-xs text-emerald-700 font-semibold">Active leads</span>
        </div>
      </div>

      {/* Add Property Form */}
      {showAddForm && (
        <form
          onSubmit={handleAddApartment}
          className="bg-white rounded-3xl p-6 border border-[#173B27]/30 shadow-sm space-y-4 text-xs"
        >
          <h3 className="font-bold text-base font-serif text-[#173B27]">
            List New Serviced Apartment / Rent House
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Apartment Name (e.g. Emerald 3-Bed Terrace)"
              className="px-3 py-2.5 rounded-xl border border-stone-300"
              required
            />
            <select
              value={area}
              onChange={(e) => setArea(e.target.value as LocationArea)}
              className="px-3 py-2.5 rounded-xl border border-stone-300 bg-white"
            >
              <option value="GRA">GRA</option>
              <option value="Jos Road">Jos Road</option>
              <option value="Shendam Road">Shendam Road</option>
              <option value="Bukan Sidi">Bukan Sidi</option>
            </select>
            <input
              type="number"
              value={bedrooms}
              onChange={(e) => setBedrooms(Number(e.target.value))}
              placeholder="Bedrooms"
              className="px-3 py-2.5 rounded-xl border border-stone-300"
            />
            <input
              type="number"
              value={sizeSqm}
              onChange={(e) => setSizeSqm(Number(e.target.value))}
              placeholder="Floor Size (sqm)"
              className="px-3 py-2.5 rounded-xl border border-stone-300"
            />
            <input
              type="number"
              value={monthlyRent}
              onChange={(e) => setMonthlyRent(Number(e.target.value))}
              placeholder="Monthly Rent (NGN)"
              className="px-3 py-2.5 rounded-xl border border-stone-300"
            />
            <input
              type="url"
              value={panoUrl}
              onChange={(e) => setPanoUrl(e.target.value)}
              placeholder="360° Panorama Image URL"
              className="px-3 py-2.5 rounded-xl border border-stone-300"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#173B27] text-white font-bold cursor-pointer"
          >
            Publish Apartment
          </button>
        </form>
      )}

      {/* Portfolio List */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 space-y-4">
        <h2 className="font-bold text-base font-serif text-[#173B27] flex items-center gap-2">
          <Building2 className="w-5 h-5 text-[#B8863B]" />
          <span>My Apartments &amp; 3D Tours</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          {myApartments.map((apt) => (
            <div
              key={apt.id}
              className="p-4 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex gap-3"
            >
              <img
                src={apt.featuredImage}
                alt={apt.name}
                className="w-24 h-24 rounded-xl object-cover shrink-0"
              />
              <div className="flex-1 min-w-0 space-y-1">
                <h4 className="font-bold text-sm text-stone-900 truncate">{apt.name}</h4>
                <p className="text-stone-600">
                  {apt.area} • {apt.bedrooms} Bed •{' '}
                  <span className="inline-flex items-center gap-0.5 font-semibold text-[#8A6124]">
                    <Maximize className="w-3 h-3" /> {apt.sizeSqm} sqm
                  </span>
                </p>
                <p className="font-mono font-black text-[#173B27]">
                  {formatNaira(apt.monthlyRent)} / mo
                </p>
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  <Eye className="w-3 h-3" /> 360° Tour Ready
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Inquiries & Earnings Feed */}
      <div className="bg-white rounded-3xl p-6 border border-stone-200 space-y-3 text-xs">
        <h2 className="font-bold text-base font-serif text-[#173B27] flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-[#B8863B]" />
          <span>Recent Property Inquiries</span>
        </h2>
        {store.inquiries.map((inq) => (
          <div
            key={inq.id}
            className="p-3.5 rounded-2xl bg-[#F9F7F1] border border-stone-200 flex items-center justify-between gap-3"
          >
            <div>
              <p className="font-bold text-stone-900">{inq.propertyTitle}</p>
              <p className="text-stone-600">
                {inq.name} ({inq.phone}) • {inq.details}
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white border border-stone-300 font-bold uppercase text-[10px] text-[#173B27]">
              {inq.status}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};
