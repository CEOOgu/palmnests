import React, { useState } from 'react';
import palmnestsLogo from '../palmnests-logo.png';
import { PalmnestsProvider, usePalmnests } from './store/PalmnestsStore';
import { Hotel, Room } from './types';
import { HotelDiscoveryView } from './components/HotelDiscoveryView';
import { HotelDetailView } from './components/HotelDetailView';
import { BookingFlowModal } from './components/BookingFlowModal';
import { RestaurantsView } from './components/RestaurantsView';
import { MallsView } from './components/MallsView';
import { ApartmentsView } from './components/ApartmentsView';
import { ProfileView } from './components/ProfileView';
import { AdminPanel } from './components/AdminPanel';
import { StaffWorkspace } from './components/StaffWorkspace';
import { OwnerDashboard } from './components/OwnerDashboard';
import { ReceptionistDesk } from './components/ReceptionistDesk';
import { LandlordDashboard } from './components/LandlordDashboard';
import { AuthModal } from './components/AuthModal';
import { NotificationsCenter } from './components/NotificationsCenter';
import {
  ArrowLeft,
  Bell,
  Building,
  Eye,
  Home,
  Mail,
  MessageCircle,
  Phone,
  ShoppingBag,
  UserCircle,
  Utensils,
  Zap,
} from 'lucide-react';

type ConsumerTab = 'hotels' | 'dining' | 'malls' | 'apartments' | 'profile';

const PORTAL_META: Record<string, { title: string; badge: string }> = {
  '/admin': { title: 'Platform Super Admin Console', badge: '/admin' },
  '/staff': { title: 'Platform Staff Workspace', badge: '/staff' },
  '/owner': { title: 'Hotel Owner Portal', badge: '/owner' },
  '/desk': { title: 'Front Desk Reception Portal', badge: '/desk' },
  '/landlord': { title: 'Rent House Landlord Portal', badge: '/landlord' },
};

const PalmnestsShell: React.FC = () => {
  const {
    users,
    currentUser,
    impersonation,
    hotels,
    restaurants,
    malls,
    apartments,
    conciergeOrders,
    bookings,
    notifications,
    settings,
    lowDataMode,
    route,
    navigate,
    setLowDataMode,
    switchRoleUser,
    exitImpersonation,
    addUser,
    addBooking,
    cancelBooking,
    submitConciergeOrder,
    submitLandlordInquiry,
    addNotification,
    markNotificationAsRead,
    addReview,
  } = usePalmnests();

  const [consumerTab, setConsumerTab] = useState<ConsumerTab>('hotels');
  const [selectedHotelId, setSelectedHotelId] = useState<string | null>(null);
  const [bookingContext, setBookingContext] = useState<{ hotel: Hotel; room: Room } | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const isPortalRoute = route !== '/';
  const approvedHotels = hotels.filter((h) => h.status === 'approved');
  const selectedHotel = selectedHotelId
    ? hotels.find((h) => h.id === selectedHotelId) || null
    : null;
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  const consumerNavItems: { id: ConsumerTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'hotels', label: 'Hotels', icon: Building },
    { id: 'dining', label: 'Dining', icon: Utensils },
    { id: 'malls', label: 'Malls', icon: ShoppingBag },
    { id: 'apartments', label: 'Apartments', icon: Home },
    { id: 'profile', label: 'Profile', icon: UserCircle },
  ];

  const handleLogoClick = () => {
    setSelectedHotelId(null);
    setConsumerTab('hotels');
    if (route !== '/') {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-[#F9F7F1] text-stone-900 flex flex-col">
      {/* SUPER ADMIN "VIEW AS..." IMPERSONATION BANNER */}
      {impersonation && (
        <div className="bg-[#B8863B] text-white px-4 py-2.5 text-xs font-bold flex flex-wrap items-center justify-between gap-2 z-50">
          <div className="flex items-center gap-2">
            <Eye className="w-4 h-4 shrink-0" />
            <span>
              Super Admin Impersonation Active — Viewing as{' '}
              <b>{impersonation.targetUser.name}</b> ({impersonation.targetUser.role.replace('_', ' ')})
            </span>
          </div>
          <button
            onClick={exitImpersonation}
            className="px-3 py-1 rounded-full bg-[#173B27] hover:bg-[#0f291b] text-white font-extrabold text-[11px] cursor-pointer shadow-xs"
          >
            Exit Back to Super Admin
          </button>
        </div>
      )}

      {/* CRISP WHITE TOP NAVIGATION BAR */}
      <header className="sticky top-0 z-40 bg-white border-b border-stone-200/80 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 sm:h-20 flex items-center justify-between gap-3">
          {/* Brand Logo (Exact Imported Asset, No Duplicate Text, No City Badge) */}
          <button
            onClick={handleLogoClick}
            aria-label="Palmnests Home"
            className="flex items-center shrink-0 cursor-pointer focus:outline-none"
          >
            <img
              src={palmnestsLogo}
              alt="Palmnests"
              className="h-14 sm:h-16 w-auto object-contain"
            />
          </button>

          {/* Center Navigation: Consumer 5-Tab Bar OR Management Portal Header */}
          {!isPortalRoute ? (
            <nav className="hidden md:flex items-center gap-1">
              {consumerNavItems.map((item) => {
                const Icon = item.icon;
                const active = consumerTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setConsumerTab(item.id);
                      if (item.id !== 'hotels') setSelectedHotelId(null);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all cursor-pointer ${
                      active
                        ? 'bg-[#173B27] text-white shadow-xs'
                        : 'text-[#173B27] hover:bg-[#F9F7F1]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          ) : (
            <div className="flex items-center gap-2 sm:gap-3 min-w-0">
              <div className="hidden sm:flex items-center gap-2">
                <span className="font-mono text-[11px] font-extrabold px-2.5 py-1 rounded-lg bg-[#173B27] text-white">
                  {PORTAL_META[route]?.badge || route}
                </span>
                <span className="text-xs font-extrabold text-[#173B27] truncate">
                  {PORTAL_META[route]?.title || 'Management Portal'}
                </span>
              </div>
              <button
                onClick={() => {
                  setConsumerTab('hotels');
                  navigate('/');
                }}
                className="px-3 py-1.5 rounded-xl bg-[#F9F7F1] border border-stone-300 hover:border-[#173B27] text-[#173B27] font-extrabold text-xs flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Consumer App</span>
              </button>
            </div>
          )}

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Low-Data Mode Toggle */}
            <button
              onClick={() => setLowDataMode(!lowDataMode)}
              title="Toggle Low-Data Mode (lazy-loads 360° panoramas)"
              className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border flex items-center gap-1 transition-all cursor-pointer ${
                lowDataMode
                  ? 'bg-[#B8863B] text-white border-[#B8863B]'
                  : 'bg-[#F9F7F1] text-[#173B27] border-stone-200 hover:border-[#173B27]'
              }`}
            >
              <Zap className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lowDataMode ? 'Low-Data On' : 'Low-Data'}</span>
            </button>

            {/* Notifications Bell */}
            <button
              onClick={() => setShowNotifications(true)}
              aria-label="Notifications"
              className="relative p-2 rounded-xl bg-[#F9F7F1] border border-stone-200 text-[#173B27] hover:border-[#173B27] transition-all cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#B8863B] text-white text-[9px] font-black flex items-center justify-center">
                  {unreadNotifCount}
                </span>
              )}
            </button>

            {/* Account Button */}
            <button
              onClick={() => setShowAuthModal(true)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#173B27] hover:bg-[#1f4e34] text-white font-bold text-xs cursor-pointer"
            >
              <span className="max-w-[110px] truncate">{currentUser.name.split(' ')[0]}</span>
            </button>
          </div>
        </div>
      </header>

      {/* MAIN VIEWPORT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {/* CONSUMER ROUTES (/) */}
        {!isPortalRoute && (
          <>
            {consumerTab === 'hotels' &&
              (selectedHotel ? (
                <HotelDetailView
                  hotel={selectedHotel}
                  currentUser={currentUser}
                  allBookings={bookings}
                  lowDataMode={lowDataMode}
                  onBack={() => setSelectedHotelId(null)}
                  onBookRoom={(room) => setBookingContext({ hotel: selectedHotel, room })}
                  onAddReview={addReview}
                />
              ) : (
                <HotelDiscoveryView
                  hotels={approvedHotels}
                  lowDataMode={lowDataMode}
                  heroHeadline={settings.cms.heroHeadline}
                  heroSubheadline={settings.cms.heroSubheadline}
                  onSelectHotel={(hotel) => setSelectedHotelId(hotel.id)}
                />
              ))}

            {consumerTab === 'dining' && (
              <RestaurantsView
                restaurants={restaurants.filter((r) => r.status === 'approved')}
                currentUser={currentUser}
                lowDataMode={lowDataMode}
                onAddReview={addReview}
                onSubmitConciergeOrder={submitConciergeOrder}
              />
            )}

            {consumerTab === 'malls' && (
              <MallsView
                malls={malls.filter((m) => m.status === 'approved')}
                currentUser={currentUser}
                lowDataMode={lowDataMode}
                onSubmitConciergeOrder={submitConciergeOrder}
              />
            )}

            {consumerTab === 'apartments' && (
              <ApartmentsView
                apartmentsLive={settings.cms.apartmentsLive}
                apartments={apartments}
                lowDataMode={lowDataMode}
                onSubmitLandlordInquiry={submitLandlordInquiry}
              />
            )}

            {consumerTab === 'profile' && (
              <ProfileView
                currentUser={currentUser}
                allUsers={users}
                bookings={bookings}
                conciergeOrders={conciergeOrders}
                onCancelBooking={cancelBooking}
                onSwitchRolePortal={(user, targetRoute) => {
                  switchRoleUser(user, targetRoute);
                  if (targetRoute === '/') {
                    setConsumerTab('hotels');
                    setSelectedHotelId(null);
                  }
                }}
              />
            )}
          </>
        )}

        {/* DEDICATED MANAGEMENT PORTAL ROUTES */}
        {route === '/admin' && <AdminPanel />}
        {route === '/staff' && <StaffWorkspace />}
        {route === '/owner' && <OwnerDashboard />}
        {route === '/desk' && <ReceptionistDesk />}
        {route === '/landlord' && <LandlordDashboard />}
      </main>

      {/* LIVE CMS CONSUMER FOOTER (Shown on Public Consumer App) */}
      {!isPortalRoute && (
        <footer className="bg-white border-t border-stone-200 mt-10 pb-24 md:pb-10 pt-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-stone-600">
            <div className="space-y-2">
              <img
                src={palmnestsLogo}
                alt="Palmnests"
                className="h-11 w-auto object-contain"
              />
              <p className="text-[11px] text-stone-500 leading-relaxed max-w-xs">
                Verified 360° luxury stays, concierge dining &amp; shopping delivery, and modern hospitality management across cities.
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="font-extrabold uppercase tracking-wider text-[11px] text-[#173B27]">
                Concierge &amp; Support
              </h4>
              <div className="space-y-1.5 text-[11px]">
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#B8863B]" />
                  <span>{settings.cms.supportPhone}</span>
                </p>
                <p className="flex items-center gap-2">
                  <MessageCircle className="w-3.5 h-3.5 text-[#B8863B]" />
                  <a
                    href={settings.cms.supportWhatsApp}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[#173B27] font-bold hover:underline"
                  >
                    WhatsApp Concierge Support
                  </a>
                </p>
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-[#B8863B]" />
                  <span>{settings.cms.contactEmail}</span>
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-extrabold uppercase tracking-wider text-[11px] text-[#173B27]">
                Follow Palmnests
              </h4>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Instagram', href: settings.cms.socialLinks.instagram },
                  { label: 'X / Twitter', href: settings.cms.socialLinks.x },
                  { label: 'Facebook', href: settings.cms.socialLinks.facebook },
                  { label: 'TikTok', href: settings.cms.socialLinks.tiktok },
                ].map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-[#F9F7F1] border border-stone-200 hover:border-[#173B27] text-[#173B27] font-bold text-[11px]"
                  >
                    {social.label}
                  </a>
                ))}
              </div>
              <p className="text-[10px] text-stone-400 pt-1">
                © {new Date().getFullYear()} Palmnests Hospitality Technologies.
              </p>
            </div>
          </div>
        </footer>
      )}

      {/* PUBLIC CONSUMER 5-TAB MOBILE BOTTOM BAR (No Owner Hub or Admin) */}
      {!isPortalRoute && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 shadow-[0_-4px_16px_rgba(0,0,0,0.06)]"
        >
          <div className="grid grid-cols-5 h-16 px-1">
            {consumerNavItems.map((item) => {
              const Icon = item.icon;
              const active = consumerTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setConsumerTab(item.id);
                    if (item.id !== 'hotels') setSelectedHotelId(null);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold transition-all cursor-pointer ${
                    active ? 'text-[#173B27]' : 'text-stone-400'
                  }`}
                >
                  <div
                    className={`p-1.5 rounded-xl transition-all ${
                      active ? 'bg-[#173B27]/10 text-[#173B27]' : ''
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}

      {/* BOOKING FLOW MODAL */}
      {bookingContext && (
        <BookingFlowModal
          hotel={bookingContext.hotel}
          room={bookingContext.room}
          currentUser={currentUser}
          onClose={() => setBookingContext(null)}
          onBookingCompleted={(newBooking) => {
            addBooking(newBooking);
          }}
          onSendNotification={(title, message, type, bookingCode) => {
            addNotification(title, message, type, bookingCode, 'sms_alert');
          }}
        />
      )}

      {/* AUTH MODAL */}
      {showAuthModal && (
        <AuthModal
          onSuccess={(newUser) => {
            addUser(newUser);
            setShowAuthModal(false);
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {/* NOTIFICATIONS DRAWER */}
      {showNotifications && (
        <NotificationsCenter
          notifications={notifications}
          onMarkAsRead={markNotificationAsRead}
          onClose={() => setShowNotifications(false)}
        />
      )}
    </div>
  );
};

export function App() {
  return (
    <PalmnestsProvider>
      <PalmnestsShell />
    </PalmnestsProvider>
  );
}

export default App;
