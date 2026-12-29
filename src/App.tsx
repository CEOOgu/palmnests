import React, { useState, useEffect } from 'react';
import {
  Hotel,
  Room,
  Restaurant,
  Booking,
  User,
  Review,
  NotificationItem,
  SystemSettings,
  UserRole,
} from './types';
import {
  INITIAL_HOTELS,
  INITIAL_RESTAURANTS,
  INITIAL_USERS,
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SYSTEM_SETTINGS,
} from './data/mockData';
import { HotelDiscoveryView } from './components/HotelDiscoveryView';
import { HotelDetailView } from './components/HotelDetailView';
import { RestaurantsView } from './components/RestaurantsView';
import { OwnerDashboard } from './components/OwnerDashboard';
import { AdminPanel } from './components/AdminPanel';
import { BookingFlowModal } from './components/BookingFlowModal';
import { UserProfileModal } from './components/UserProfileModal';
import { AuthModal } from './components/AuthModal';
import { NotificationsCenter } from './components/NotificationsCenter';
import { evaluateCancellationRefund, formatNaira } from './utils/bookingRules';
import {
  Building,
  Utensils,
  User as UserIcon,
  Bell,
  ShieldCheck,
  Zap,
  Wifi,
  Sparkles,
  Sliders,
  Settings,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Menu,
  X,
  Compass,
} from 'lucide-react';

export default function App() {
  // Persistent state backed by localStorage
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('palmnest_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const savedId = localStorage.getItem('palmnest_current_user_id');
    const matched = users.find((u) => u.id === savedId);
    return matched || users[0];
  });

  const [hotels, setHotels] = useState<Hotel[]>(() => {
    const saved = localStorage.getItem('palmnest_hotels');
    return saved ? JSON.parse(saved) : INITIAL_HOTELS;
  });

  const [restaurants, setRestaurants] = useState<Restaurant[]>(() => {
    const saved = localStorage.getItem('palmnest_restaurants');
    return saved ? JSON.parse(saved) : INITIAL_RESTAURANTS;
  });

  const [bookings, setBookings] = useState<Booking[]>(() => {
    const saved = localStorage.getItem('palmnest_bookings');
    return saved ? JSON.parse(saved) : INITIAL_BOOKINGS;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>(() => {
    const saved = localStorage.getItem('palmnest_notifications');
    return saved ? JSON.parse(saved) : INITIAL_NOTIFICATIONS;
  });

  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem('palmnest_settings');
    return saved ? JSON.parse(saved) : INITIAL_SYSTEM_SETTINGS;
  });

  const [lowDataMode, setLowDataMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('palmnest_low_data');
    return saved === 'true';
  });

  // Navigation State
  const [activeTab, setActiveTab] = useState<'hotels' | 'restaurants' | 'owner' | 'admin'>('hotels');
  const [selectedHotel, setSelectedHotel] = useState<Hotel | null>(null);

  // Active Modals
  const [bookingRoomTarget, setBookingRoomTarget] = useState<{ hotel: Hotel; room: Room } | null>(null);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);
  const [showProfileModal, setShowProfileModal] = useState<boolean>(false);
  const [showNotifications, setShowNotifications] = useState<boolean>(false);

  // Sync to LocalStorage
  useEffect(() => {
    localStorage.setItem('palmnest_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('palmnest_current_user_id', currentUser.id);
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('palmnest_hotels', JSON.stringify(hotels));
  }, [hotels]);

  useEffect(() => {
    localStorage.setItem('palmnest_restaurants', JSON.stringify(restaurants));
  }, [restaurants]);

  useEffect(() => {
    localStorage.setItem('palmnest_bookings', JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem('palmnest_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('palmnest_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('palmnest_low_data', String(lowDataMode));
  }, [lowDataMode]);

  // Notifications helper
  const addNotification = (
    title: string,
    message: string,
    type: NotificationItem['type'] = 'booking',
    bookingCode?: string,
    channel: NotificationItem['channel'] = 'sms_alert'
  ) => {
    const newItem: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      userId: currentUser.id,
      title,
      message,
      type,
      channel,
      timestamp: new Date().toISOString(),
      read: false,
      bookingCode,
    };
    setNotifications((prev) => [newItem, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  // Booking handlers
  const handleBookingCompleted = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
  };

  // Check-in code verification by Hotel Owner
  const handleVerifyCheckInCode = (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    const matched = bookings.find((b) => b.bookingCode.toUpperCase() === cleanCode);

    if (!matched) {
      return {
        success: false,
        message: `Booking code "${cleanCode}" was not found in Lafia reservations.`,
      };
    }

    if (matched.status === 'checked_in') {
      return {
        success: false,
        message: `Guest ${matched.userName} is ALREADY checked in with code ${cleanCode}.`,
        booking: matched,
      };
    }

    if (matched.status === 'cancelled') {
      return {
        success: false,
        message: `This reservation was cancelled by the guest.`,
        booking: matched,
      };
    }

    // Update status to checked_in
    setBookings((prev) =>
      prev.map((b) =>
        b.id === matched.id
          ? { ...b, status: 'checked_in' as const, checkedInAt: new Date().toISOString() }
          : b
      )
    );

    addNotification(
      'Arrival Confirmed at Front Desk',
      `Welcome to ${matched.hotelName}! Your arrival was verified with code ${cleanCode}.`,
      'booking',
      cleanCode,
      'in_app'
    );

    return {
      success: true,
      message: `Verified! Guest ${matched.userName} checked in successfully.`,
      booking: { ...matched, status: 'checked_in' as const },
    };
  };

  // Block room date by owner
  const handleBlockRoomDate = (hotelId: string, roomId: string, date: string) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          rooms: h.rooms.map((r) =>
            r.id === roomId
              ? { ...r, blockedDates: [...r.blockedDates, date] }
              : r
          ),
        };
      })
    );
  };

  // Add room by owner
  const handleAddRoom = (hotelId: string, roomData: Omit<Room, 'id'>) => {
    const newRoom: Room = {
      ...roomData,
      id: `room-${Date.now()}`,
    };
    setHotels((prev) =>
      prev.map((h) => (h.id === hotelId ? { ...h, rooms: [...h.rooms, newRoom] } : h))
    );
  };

  // Cancel booking
  const handleCancelBooking = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) return;

    const evaluation = evaluateCancellationRefund(target);

    setBookings((prev) =>
      prev.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              status: evaluation.refundAmount > 0 ? 'refunded' : 'cancelled',
              refundAmount: evaluation.refundAmount,
              refundStatus: evaluation.refundType,
              cancelledAt: new Date().toISOString(),
            }
          : b
      )
    );

    addNotification(
      'Booking Cancelled',
      `Your reservation ${target.bookingCode} at ${target.hotelName} was cancelled. ${evaluation.policyNote}`,
      'cancellation',
      target.bookingCode,
      'sms_alert'
    );
  };

  // Admin handlers
  const handleApproveHotel = (hotelId: string) => {
    setHotels((prev) =>
      prev.map((h) => (h.id === hotelId ? { ...h, status: 'approved' } : h))
    );
    alert('Hotel approved and published to Lafia discovery listing!');
  };

  const handleRejectHotel = (hotelId: string) => {
    setHotels((prev) =>
      prev.map((h) => (h.id === hotelId ? { ...h, status: 'rejected' } : h))
    );
  };

  const handleToggleUserBan = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, isBanned: !u.isBanned } : u))
    );
  };

  const handleProcessRefund = (bookingId: string) => {
    handleCancelBooking(bookingId);
  };

  const handleAddReview = (reviewData: Omit<Review, 'id' | 'date'>) => {
    // If it's hotel review, update hotel rating average
    if (reviewData.targetType === 'hotel') {
      setHotels((prev) =>
        prev.map((h) => {
          if (h.id !== reviewData.targetId) return h;
          const newCount = h.reviewCount + 1;
          const newRating = Number(
            ((h.rating * h.reviewCount + reviewData.rating) / newCount).toFixed(1)
          );
          return { ...h, rating: newRating, reviewCount: newCount };
        })
      );
    }
  };

  const unreadNotifsCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#fcf9f2] text-stone-900 font-sans selection:bg-emerald-200">
      {/* Top Application Header */}
      <header className="sticky top-0 z-40 bg-emerald-900/95 backdrop-blur-md text-stone-50 border-b border-emerald-800 shadow-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          {/* Logo & Destination */}
          <div
            onClick={() => {
              setActiveTab('hotels');
              setSelectedHotel(null);
            }}
            className="flex items-center gap-2.5 cursor-pointer select-none"
          >
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 to-amber-300 flex items-center justify-center text-emerald-950 font-black shadow-md border border-amber-200">
              <span className="text-xl font-serif">P</span>
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-lg sm:text-xl font-serif tracking-tight text-white">
                  Palmnest
                </span>
                <span className="text-[10px] font-extrabold bg-amber-400 text-emerald-950 px-1.5 py-0.2 rounded-full uppercase tracking-wider">
                  Lafia
                </span>
              </div>
              <p className="text-[10px] text-emerald-200 -mt-0.5 hidden sm:block">
                Hotels & 360° Tours in Nasarawa State
              </p>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-1 bg-emerald-950/60 p-1 rounded-2xl border border-emerald-800/60">
            <button
              onClick={() => {
                setActiveTab('hotels');
                setSelectedHotel(null);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'hotels'
                  ? 'bg-emerald-800 text-stone-50 shadow-sm'
                  : 'text-emerald-200 hover:text-white'
              }`}
            >
              Hotels & Stays
            </button>
            <button
              onClick={() => {
                setActiveTab('restaurants');
                setSelectedHotel(null);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'restaurants'
                  ? 'bg-emerald-800 text-stone-50 shadow-sm'
                  : 'text-emerald-200 hover:text-white'
              }`}
            >
              Restaurants & Dining
            </button>
            <button
              onClick={() => {
                setActiveTab('owner');
                setSelectedHotel(null);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'owner'
                  ? 'bg-emerald-800 text-stone-50 shadow-sm'
                  : 'text-emerald-200 hover:text-white'
              }`}
            >
              Hotel Owner Portal
            </button>
            <button
              onClick={() => {
                setActiveTab('admin');
                setSelectedHotel(null);
              }}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === 'admin'
                  ? 'bg-amber-400 text-stone-950 shadow-sm'
                  : 'text-amber-300 hover:text-white'
              }`}
            >
              Admin HQ
            </button>
          </nav>

          {/* Header Controls: Low-Data Mode, Notifications, Persona Switcher */}
          <div className="flex items-center gap-2">
            {/* Low Data Mode Toggle (Requirement 13) */}
            <button
              onClick={() => setLowDataMode(!lowDataMode)}
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                lowDataMode
                  ? 'bg-emerald-700 text-amber-200 border-amber-400/50 shadow-xs'
                  : 'bg-emerald-950/50 text-emerald-300 border-emerald-800 hover:text-white'
              }`}
              title="Low-Data Mode optimizes bandwidth on slow mobile networks by compressing images and lazy-loading 360° virtual tours"
            >
              <Smartphone className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {lowDataMode ? 'Low-Data: ON' : 'Low-Data: OFF'}
              </span>
            </button>

            {/* Notifications Bell */}
            <button
              onClick={() => setShowNotifications(true)}
              className="relative p-2 rounded-xl bg-emerald-950/60 border border-emerald-800/80 text-emerald-200 hover:text-white transition-colors cursor-pointer"
              aria-label="Open notifications"
            >
              <Bell className="w-4 h-4" />
              {unreadNotifsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-emerald-950 text-[10px] font-black flex items-center justify-center animate-pulse">
                  {unreadNotifsCount}
                </span>
              )}
            </button>

            {/* Active User / Profile Button */}
            <button
              onClick={() => setShowProfileModal(true)}
              className="flex items-center gap-2 p-1 pl-2 pr-2.5 rounded-xl bg-emerald-950/60 border border-emerald-800/80 hover:bg-emerald-800/70 transition-all cursor-pointer text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-amber-400 text-stone-950 font-bold flex items-center justify-center text-xs">
                {currentUser.name.charAt(0)}
              </div>
              <div className="hidden lg:block text-xs leading-none">
                <span className="font-bold text-stone-100 block truncate max-w-[100px]">
                  {currentUser.name.split(' ')[0]}
                </span>
                <span className="text-[10px] text-amber-300 uppercase tracking-wider font-semibold">
                  {currentUser.role}
                </span>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 py-6">
        {/* Active Tab View */}
        {selectedHotel ? (
          <HotelDetailView
            hotel={selectedHotel}
            currentUser={currentUser}
            userBookings={bookings}
            lowDataMode={lowDataMode}
            onBack={() => setSelectedHotel(null)}
            onBookRoom={(room) => setBookingRoomTarget({ hotel: selectedHotel, room })}
            onAddReview={handleAddReview}
          />
        ) : activeTab === 'hotels' ? (
          <HotelDiscoveryView
            hotels={hotels}
            lowDataMode={lowDataMode}
            onSelectHotel={(hotel) => setSelectedHotel(hotel)}
          />
        ) : activeTab === 'restaurants' ? (
          <RestaurantsView
            restaurants={restaurants}
            currentUser={currentUser}
            lowDataMode={lowDataMode}
            onAddReview={handleAddReview}
          />
        ) : activeTab === 'owner' ? (
          <OwnerDashboard
            currentUser={currentUser}
            hotels={hotels}
            bookings={bookings}
            commissionRate={settings.commissionRate}
            onAddHotel={(hotelData) => {
              const newHotel: Hotel = {
                ...hotelData,
                id: `hotel-${Date.now()}`,
                status: 'pending', // Requires admin approval!
                createdAt: new Date().toISOString(),
              };
              setHotels((prev) => [newHotel, ...prev]);
              alert('Hotel listing submitted! It will appear in Lafia search once approved by admin.');
            }}
            onAddRoom={handleAddRoom}
            onVerifyCheckInCode={handleVerifyCheckInCode}
            onBlockRoomDate={handleBlockRoomDate}
          />
        ) : (
          <AdminPanel
            hotels={hotels}
            restaurants={restaurants}
            bookings={bookings}
            users={users}
            settings={settings}
            onUpdateCommissionRate={(rate) =>
              setSettings((prev) => ({ ...prev, commissionRate: rate }))
            }
            onApproveHotel={handleApproveHotel}
            onRejectHotel={handleRejectHotel}
            onApproveRestaurant={(id) => {
              setRestaurants((prev) =>
                prev.map((r) => (r.id === id ? { ...r, status: 'approved' } : r))
              );
            }}
            onToggleUserBan={handleToggleUserBan}
            onProcessRefund={handleProcessRefund}
          />
        )}
      </main>

      {/* Mobile-First Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-stone-200 px-2 py-1 shadow-2xl flex items-center justify-around">
        <button
          onClick={() => {
            setActiveTab('hotels');
            setSelectedHotel(null);
          }}
          className={`flex flex-col items-center py-1.5 px-3 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'hotels' && !selectedHotel
              ? 'text-emerald-800 font-extrabold'
              : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Building className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Hotels</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('restaurants');
            setSelectedHotel(null);
          }}
          className={`flex flex-col items-center py-1.5 px-3 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'restaurants'
              ? 'text-emerald-800 font-extrabold'
              : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Utensils className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Dining</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('owner');
            setSelectedHotel(null);
          }}
          className={`flex flex-col items-center py-1.5 px-3 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'owner'
              ? 'text-emerald-800 font-extrabold'
              : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <ShieldCheck className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Owner Hub</span>
        </button>

        <button
          onClick={() => {
            setActiveTab('admin');
            setSelectedHotel(null);
          }}
          className={`flex flex-col items-center py-1.5 px-3 rounded-xl transition-colors cursor-pointer ${
            activeTab === 'admin'
              ? 'text-amber-600 font-extrabold'
              : 'text-stone-500 hover:text-stone-900'
          }`}
        >
          <Settings className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Admin</span>
        </button>

        <button
          onClick={() => setShowProfileModal(true)}
          className="flex flex-col items-center py-1.5 px-3 rounded-xl text-stone-500 hover:text-stone-900 transition-colors cursor-pointer"
        >
          <UserIcon className="w-5 h-5" />
          <span className="text-[10px] mt-0.5">Profile</span>
        </button>
      </nav>

      {/* MODAL 1: BOOKING & CHECKOUT MODAL (WITH 10-MIN LOCK) */}
      {bookingRoomTarget && (
        <BookingFlowModal
          hotel={bookingRoomTarget.hotel}
          room={bookingRoomTarget.room}
          currentUser={currentUser}
          onClose={() => setBookingRoomTarget(null)}
          onBookingCompleted={handleBookingCompleted}
          onSendNotification={addNotification}
        />
      )}

      {/* MODAL 2: USER PROFILE & BOOKINGS HISTORY */}
      {showProfileModal && (
        <UserProfileModal
          currentUser={currentUser}
          allUsers={users}
          bookings={bookings}
          onSwitchUser={(user) => {
            setCurrentUser(user);
            setShowProfileModal(false);
          }}
          onCancelBooking={handleCancelBooking}
          onClose={() => setShowProfileModal(false)}
        />
      )}

      {/* MODAL 3: AUTH MODAL (SIGN IN / SIGN UP) */}
      {showAuthModal && (
        <AuthModal
          onSuccess={(user) => {
            setUsers((prev) => [user, ...prev]);
            setCurrentUser(user);
            setShowAuthModal(false);
          }}
          onClose={() => setShowAuthModal(false)}
        />
      )}

      {/* MODAL 4: NOTIFICATIONS CENTER */}
      {showNotifications && (
        <NotificationsCenter
          notifications={notifications}
          onMarkAsRead={markNotificationAsRead}
          onClose={() => setShowNotifications(false)}
        />
      )}
    </div>
  );
}
