import React, { useState } from 'react';
import { ApartmentListing, LandlordInquiry } from '../types';
import { formatNaira, sortSponsoredFirst } from '../utils/bookingRules';
import { PanoramaViewer } from './PanoramaViewer';
import {
  Home,
  Sparkles,
  CheckCircle2,
  MapPin,
  Bed,
  Bath,
  Maximize,
  Cpu,
  Eye,
  X,
  Crown,
  Send,
  ShieldCheck,
  Building2,
} from 'lucide-react';

interface ApartmentsViewProps {
  apartmentsLive: boolean;
  apartments: ApartmentListing[];
  lowDataMode: boolean;
  onSubmitLandlordInquiry: (
    inq: Omit<LandlordInquiry, 'id' | 'tenant_id' | 'status' | 'createdAt'>
  ) => void;
}

export const ApartmentsView: React.FC<ApartmentsViewProps> = ({
  apartmentsLive,
  apartments,
  lowDataMode,
  onSubmitLandlordInquiry,
}) => {
  const [showInquiryModal, setShowInquiryModal] = useState(false);
  const [submittedInquiry, setSubmittedInquiry] = useState(false);
  const [tourApartment, setTourApartment] = useState<ApartmentListing | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [propertyTitle, setPropertyTitle] = useState('');
  const [location, setLocation] = useState('');
  const [propertyType, setPropertyType] =
    useState<LandlordInquiry['propertyType']>('Serviced Apartment');
  const [unitsCount, setUnitsCount] = useState(2);
  const [details, setDetails] = useState('');

  const handleInquirySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitLandlordInquiry({
      name,
      email,
      phone,
      propertyTitle,
      location,
      propertyType,
      unitsCount,
      details,
    });
    setSubmittedInquiry(true);
    setName('');
    setEmail('');
    setPhone('');
    setPropertyTitle('');
    setLocation('');
    setDetails('');
  };

  const approvedApartments = sortSponsoredFirst(
    apartments.filter((a) => a.status === 'approved'),
    (a, b) => b.monthlyRent - a.monthlyRent
  );

  return (
    <div className="max-w-5xl mx-auto pb-24 md:pb-12 animate-in fade-in">
      {!apartmentsLive ? (
        /* SLEEK LUXURY COMING SOON SCREEN (DEFAULT UNTIL SUPER ADMIN FLIPS ON) */
        <div className="space-y-6">
          <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#173B27] via-[#1d4830] to-[#0f291b] text-white p-8 sm:p-12 shadow-xl border border-[#173B27]">
            <div className="relative z-10 max-w-2xl space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-wider bg-[#B8863B] text-white shadow">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Launching Soon on Palmnests</span>
              </span>
              <h1 className="text-3xl sm:text-4xl font-black font-serif leading-tight">
                Rent Houses &amp; Serviced Apartments — Coming Soon
              </h1>
              <p className="text-xs sm:text-sm text-stone-200 leading-relaxed">
                We are filming verified 360° virtual tours of executive serviced apartments, self-contained studios, and estate rent houses with guaranteed solar power, borehole water, and transparent leases.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    setSubmittedInquiry(false);
                    setShowInquiryModal(true);
                  }}
                  className="px-6 py-3.5 rounded-2xl bg-[#B8863B] hover:bg-[#9f7230] text-white font-extrabold text-xs sm:text-sm shadow-lg flex items-center gap-2 transition-all active:scale-95 cursor-pointer"
                >
                  <Building2 className="w-4 h-4" />
                  <span>List Your Property / Send Inquiry</span>
                </button>
              </div>
            </div>
          </div>

          {/* Value Proposition Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-[#173B27]/10 text-[#173B27] flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-stone-900 font-serif">3D / 360° Apartment Tours</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Walk through living rooms, kitchens, and bedrooms online before scheduling a physical inspection.
              </p>
            </div>
            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-[#B8863B]/15 text-[#8A6124] flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-stone-900 font-serif">Verified Landlords Only</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Every landlord and property title is vetted by Palmnests HQ so renters never face inspection scams.
              </p>
            </div>
            <div className="bg-white rounded-3xl p-5 border border-stone-200 shadow-xs space-y-2">
              <div className="w-10 h-10 rounded-2xl bg-[#173B27]/10 text-[#173B27] flex items-center justify-center">
                <Home className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-sm text-stone-900 font-serif">Direct Landlord Portal</h3>
              <p className="text-xs text-stone-600 leading-relaxed">
                Property owners get dedicated dashboards for 3D media, tenant inquiries, and rental earnings tracking.
              </p>
            </div>
          </div>
        </div>
      ) : (
        /* LIVE APARTMENTS DIRECTORY (ACTIVATED VIA SUPER ADMIN MASTER TOGGLE) */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-[11px] uppercase tracking-wider font-extrabold text-white bg-[#173B27] px-3 py-1 rounded-full">
                Live Verified Residences
              </span>
              <h1 className="text-2xl sm:text-3xl font-black text-stone-900 font-serif mt-2">
                Serviced Apartments &amp; Rent Houses
              </h1>
              <p className="text-xs sm:text-sm text-stone-600 mt-1">
                Tour verified long-stay residences in 360° and connect directly with vetted landlords.
              </p>
            </div>
            <button
              onClick={() => {
                setSubmittedInquiry(false);
                setShowInquiryModal(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-[#B8863B] hover:bg-[#9f7230] text-white text-xs font-bold shadow-sm self-start cursor-pointer"
            >
              + List Your Property / Send Inquiry
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {approvedApartments.map((apt) => (
              <div
                key={apt.id}
                className={`bg-white rounded-3xl overflow-hidden border shadow-sm flex flex-col ${
                  apt.isSponsored
                    ? 'border-[#B8863B]/60 ring-1 ring-[#B8863B]/20'
                    : 'border-stone-200'
                }`}
              >
                <div className="relative h-52 w-full">
                  <img
                    src={apt.featuredImage}
                    alt={apt.name}
                    className="w-full h-full object-cover"
                    loading={lowDataMode ? 'lazy' : 'eager'}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950/80 via-transparent to-transparent" />
                  <div className="absolute top-3 left-3 flex gap-1.5">
                    {apt.isSponsored && (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-[#B8863B] text-white">
                        <Crown className="w-3 h-3" /> Featured
                      </span>
                    )}
                    <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-[#173B27]/90 text-white">
                      {apt.area}
                    </span>
                  </div>
                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <h3 className="font-bold text-lg font-serif">{apt.name}</h3>
                    <p className="text-xs text-stone-300 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D8AD64]" />
                      <span>{apt.address}</span>
                    </p>
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <p className="text-xs text-stone-600 line-clamp-2">{apt.description}</p>
                    <div className="flex flex-wrap items-center gap-3 text-xs font-bold text-stone-700 mt-3 py-2 border-y border-stone-100">
                      <span className="flex items-center gap-1">
                        <Bed className="w-3.5 h-3.5 text-[#173B27]" /> {apt.bedrooms} Bed
                      </span>
                      <span className="flex items-center gap-1">
                        <Bath className="w-3.5 h-3.5 text-[#173B27]" /> {apt.bathrooms} Bath
                      </span>
                      <span className="flex items-center gap-1 text-[#8A6124]">
                        <Maximize className="w-3.5 h-3.5" /> {apt.sizeSqm} sqm
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {apt.gadgetBrands.slice(0, 3).map((g, idx) => (
                        <span
                          key={idx}
                          className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#F9F7F1] text-stone-700 border border-stone-200"
                        >
                          <Cpu className="w-3 h-3 text-[#B8863B]" /> {g}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] text-stone-500 block">Monthly / Annual</span>
                      <p className="font-mono font-black text-base text-[#173B27]">
                        {formatNaira(apt.monthlyRent)}
                        <span className="text-[11px] font-normal text-stone-500">/mo</span>
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setTourApartment(apt)}
                        className="px-3 py-2 rounded-xl bg-[#F9F7F1] border border-stone-300 text-[#173B27] font-bold text-xs flex items-center gap-1 cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>3D Tour</span>
                      </button>
                      <button
                        onClick={() => {
                          setPropertyTitle(`Viewing Request: ${apt.name}`);
                          setLocation(apt.area);
                          setSubmittedInquiry(false);
                          setShowInquiryModal(true);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#173B27] text-white font-bold text-xs cursor-pointer"
                      >
                        Inquire
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3D Tour Modal for Live Apartments */}
      {tourApartment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-sm">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-5 border border-stone-200 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base font-serif text-stone-900">{tourApartment.name}</h3>
                <p className="text-xs text-stone-500">
                  {tourApartment.sizeSqm} sqm • {tourApartment.area}
                </p>
              </div>
              <button
                onClick={() => setTourApartment(null)}
                className="p-1.5 rounded-full bg-stone-100 hover:bg-stone-200 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <PanoramaViewer
              imageUrl={tourApartment.panorama360Url}
              roomName={tourApartment.name}
              photos={tourApartment.photos}
              gadgetBrands={tourApartment.gadgetBrands}
              lowDataMode={lowDataMode}
            />
          </div>
        </div>
      )}

      {/* Landlord Property Listing / Inquiry Modal */}
      {showInquiryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-950/75 backdrop-blur-sm animate-in fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full border border-stone-200 shadow-2xl overflow-hidden my-6">
            <div className="p-5 bg-[#173B27] text-white flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base font-serif">List Your Property / Send Inquiry</h3>
                <p className="text-xs text-stone-200">
                  Routes directly to Palmnests Super Admin Onboarding Queue
                </p>
              </div>
              <button
                onClick={() => setShowInquiryModal(false)}
                aria-label="Close inquiry modal"
                className="p-1.5 rounded-full text-stone-200 hover:text-white hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submittedInquiry ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-100 text-[#173B27] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h4 className="text-xl font-black font-serif text-stone-900">
                  Inquiry Saved Successfully!
                </h4>
                <p className="text-xs text-stone-600 max-w-sm mx-auto">
                  Thank you! Your property details have been logged in the Palmnests Super Admin Inquiries desk. Our 3D photography & onboarding team will reach out shortly.
                </p>
                <button
                  onClick={() => setShowInquiryModal(false)}
                  className="px-6 py-2.5 rounded-xl bg-[#173B27] text-white text-xs font-bold cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleInquirySubmit} className="p-5 space-y-3.5 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alhaji Musa Bello"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Phone / WhatsApp</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="landlord@domain.com"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Property Name / Title</label>
                    <input
                      type="text"
                      value={propertyTitle}
                      onChange={(e) => setPropertyTitle(e.target.value)}
                      placeholder="e.g. Royal Palm Terrace Flats"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                      required
                    />
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">City / Area</label>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. GRA, Jos Road, Abuja"
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Property Type</label>
                    <select
                      value={propertyType}
                      onChange={(e) =>
                        setPropertyType(e.target.value as LandlordInquiry['propertyType'])
                      }
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-white outline-none focus:border-[#173B27]"
                    >
                      <option value="Serviced Apartment">Serviced Apartment</option>
                      <option value="Self-Contain">Self-Contain</option>
                      <option value="2-3 Bedroom Flat">2-3 Bedroom Flat</option>
                      <option value="Duplex / Estate House">Duplex / Estate House</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-stone-700 mb-1">Available Units</label>
                    <input
                      type="number"
                      min={1}
                      value={unitsCount}
                      onChange={(e) => setUnitsCount(Number(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-stone-700 mb-1">Property Details</label>
                  <textarea
                    rows={3}
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    placeholder="Share bedrooms, power/solar setup, rent range, and whether you need Palmnests 360° photography..."
                    className="w-full p-3 rounded-xl border border-stone-300 outline-none focus:border-[#173B27]"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-bold flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Property Inquiry</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
