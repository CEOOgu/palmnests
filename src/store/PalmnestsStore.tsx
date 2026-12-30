import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Hotel,
  Room,
  Restaurant,
  ShoppingMall,
  ApartmentListing,
  LandlordInquiry,
  ConciergeOrder,
  ConciergeOrderStatus,
  HotelExpense,
  ReceptionistStaff,
  SponsoredAdCampaign,
  Booking,
  User,
  Review,
  NotificationItem,
  SystemSettings,
  SiteCMS,
  StaffPermission,
  PayoutMode,
} from '../types';
import {
  INITIAL_HOTELS,
  INITIAL_RESTAURANTS,
  INITIAL_MALLS,
  INITIAL_APARTMENTS,
  INITIAL_LANDLORD_INQUIRIES,
  INITIAL_CONCIERGE_ORDERS,
  INITIAL_HOTEL_EXPENSES,
  INITIAL_RECEPTIONISTS,
  INITIAL_AD_CAMPAIGNS,
  INITIAL_USERS,
  INITIAL_BOOKINGS,
  INITIAL_NOTIFICATIONS,
  INITIAL_SYSTEM_SETTINGS,
  PLATFORM_TENANT_ID,
} from '../data/mockData';
import {
  evaluateCancellationRefund,
  generateBookingNumber,
  verifyOneTimeQr,
} from '../utils/bookingRules';

const STORAGE_PREFIX = 'palmnests_os_v3_';

function loadState<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export interface ImpersonationSession {
  originalAdminId: string;
  targetUser: User;
  targetRoute: string;
}

interface PalmnestsContextValue {
  // Core Multi-Tenant Collections
  users: User[];
  currentUser: User;
  impersonation: ImpersonationSession | null;
  hotels: Hotel[];
  restaurants: Restaurant[];
  malls: ShoppingMall[];
  apartments: ApartmentListing[];
  inquiries: LandlordInquiry[];
  conciergeOrders: ConciergeOrder[];
  bookings: Booking[];
  expenses: HotelExpense[];
  receptionists: ReceptionistStaff[];
  adCampaigns: SponsoredAdCampaign[];
  notifications: NotificationItem[];
  settings: SystemSettings;
  lowDataMode: boolean;

  // Navigation / Route
  route: string;
  navigate: (path: string) => void;

  // User & Role Actions
  setLowDataMode: (v: boolean) => void;
  switchRoleUser: (user: User, targetRoute?: string) => void;
  startImpersonation: (targetUser: User, targetRoute: string) => void;
  exitImpersonation: () => void;
  addUser: (user: User) => void;
  toggleUserBan: (userId: string) => void;

  // Staff & Permissions
  addStaffMember: (name: string, email: string, phone: string, permissions: StaffPermission[]) => void;
  toggleStaffPermission: (userId: string, permission: StaffPermission) => void;

  // CMS & Settings
  updateCMS: (patch: Partial<SiteCMS>) => void;
  updateCommissionRate: (rate: number) => void;

  // Hotels & 3D Media
  addHotel: (hotel: Omit<Hotel, 'id' | 'hotel_id' | 'tenant_id' | 'createdAt' | 'status'>) => void;
  updateHotel: (hotelId: string, patch: Partial<Hotel>) => void;
  deleteHotel: (hotelId: string) => void;
  approveHotel: (hotelId: string) => void;
  rejectHotel: (hotelId: string) => void;
  toggleHotelSponsored: (hotelId: string) => void;
  setHotelPayoutMode: (hotelId: string, mode: PayoutMode) => void;
  addRoom: (hotelId: string, roomData: Omit<Room, 'id' | 'hotel_id' | 'tenant_id'>) => void;
  updateRoom: (hotelId: string, roomId: string, patch: Partial<Room>) => void;
  blockRoomDate: (hotelId: string, roomId: string, date: string) => void;

  // Bookings, Walk-Ins & One-Time QR
  addBooking: (booking: Booking) => void;
  createWalkInBooking: (params: {
    hotel: Hotel;
    room: Room;
    guestName: string;
    guestPhone: string;
    checkInDate: string;
    checkOutDate: string;
    nights: number;
    guests: number;
    paymentCollected: boolean;
  }) => Booking;
  verifyQrOrCode: (
    codeOrToken: string,
    deskHotelId: string
  ) => {
    status: 'not_found' | 'wrong_hotel' | 'already_used' | 'cancelled' | 'valid';
    message: string;
    booking?: Booking;
  };
  approveQrCheckIn: (bookingId: string) => { success: boolean; message: string; booking?: Booking };
  cancelBooking: (bookingId: string) => void;

  // Hotel Expenses & Receptionists
  addHotelExpense: (expense: Omit<HotelExpense, 'id'>) => void;
  deleteHotelExpense: (expenseId: string) => void;
  addReceptionist: (hotelId: string, tenantId: string, name: string, email: string, phone: string) => void;
  updateReceptionistStatus: (id: string, status: ReceptionistStaff['status']) => void;
  removeReceptionist: (id: string) => void;

  // Dining, Malls & Concierge Orders
  addRestaurant: (rest: Omit<Restaurant, 'id' | 'tenant_id'>) => void;
  toggleRestaurantSponsored: (id: string) => void;
  approveRestaurant: (id: string) => void;
  deleteRestaurant: (id: string) => void;
  addMall: (mall: Omit<ShoppingMall, 'id' | 'tenant_id'>) => void;
  toggleMallSponsored: (id: string) => void;
  deleteMall: (id: string) => void;
  submitConciergeOrder: (
    order: Omit<ConciergeOrder, 'id' | 'orderCode' | 'tenant_id' | 'status' | 'createdAt'>
  ) => ConciergeOrder;
  updateConciergeOrderStatus: (orderId: string, status: ConciergeOrderStatus) => void;

  // Apartments & Landlord Inquiries
  addApartment: (apt: Omit<ApartmentListing, 'id' | 'createdAt'>) => void;
  updateApartment: (id: string, patch: Partial<ApartmentListing>) => void;
  deleteApartment: (id: string) => void;
  toggleApartmentSponsored: (id: string) => void;
  submitLandlordInquiry: (
    inq: Omit<LandlordInquiry, 'id' | 'tenant_id' | 'status' | 'createdAt'>
  ) => void;
  updateInquiryStatus: (id: string, status: LandlordInquiry['status']) => void;

  // Sponsored Ad Campaigns & Notifications
  addAdCampaign: (campaign: Omit<SponsoredAdCampaign, 'id' | 'tenant_id' | 'sentCount' | 'createdAt'>) => void;
  toggleAdCampaign: (id: string) => void;
  dispatchAdCampaignNow: (id: string) => void;
  addNotification: (
    title: string,
    message: string,
    type?: NotificationItem['type'],
    bookingCode?: string,
    channel?: NotificationItem['channel']
  ) => void;
  markNotificationAsRead: (id: string) => void;
  addReview: (review: Omit<Review, 'id' | 'date'>) => void;
}

const PalmnestsContext = createContext<PalmnestsContextValue | null>(null);

export const PalmnestsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [users, setUsers] = useState<User[]>(() => loadState('users', INITIAL_USERS));
  const [currentUserId, setCurrentUserId] = useState<string>(() =>
    loadState('current_user_id', INITIAL_USERS[0].id)
  );
  const [impersonation, setImpersonation] = useState<ImpersonationSession | null>(null);

  const [hotels, setHotels] = useState<Hotel[]>(() => loadState('hotels', INITIAL_HOTELS));
  const [restaurants, setRestaurants] = useState<Restaurant[]>(() =>
    loadState('restaurants', INITIAL_RESTAURANTS)
  );
  const [malls, setMalls] = useState<ShoppingMall[]>(() => loadState('malls', INITIAL_MALLS));
  const [apartments, setApartments] = useState<ApartmentListing[]>(() =>
    loadState('apartments', INITIAL_APARTMENTS)
  );
  const [inquiries, setInquiries] = useState<LandlordInquiry[]>(() =>
    loadState('inquiries', INITIAL_LANDLORD_INQUIRIES)
  );
  const [conciergeOrders, setConciergeOrders] = useState<ConciergeOrder[]>(() =>
    loadState('concierge_orders', INITIAL_CONCIERGE_ORDERS)
  );
  const [bookings, setBookings] = useState<Booking[]>(() =>
    loadState('bookings', INITIAL_BOOKINGS)
  );
  const [expenses, setExpenses] = useState<HotelExpense[]>(() =>
    loadState('expenses', INITIAL_HOTEL_EXPENSES)
  );
  const [receptionists, setReceptionists] = useState<ReceptionistStaff[]>(() =>
    loadState('receptionists', INITIAL_RECEPTIONISTS)
  );
  const [adCampaigns, setAdCampaigns] = useState<SponsoredAdCampaign[]>(() =>
    loadState('ad_campaigns', INITIAL_AD_CAMPAIGNS)
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    loadState('notifications', INITIAL_NOTIFICATIONS)
  );
  const [settings, setSettings] = useState<SystemSettings>(() =>
    loadState('settings', INITIAL_SYSTEM_SETTINGS)
  );
  const [lowDataMode, setLowDataMode] = useState<boolean>(() => loadState('low_data', false));

  const [route, setRoute] = useState<string>(() => {
    const p = window.location.pathname;
    if (['/admin', '/staff', '/owner', '/desk', '/landlord'].includes(p)) return p;
    return '/';
  });

  useEffect(() => {
    const onPopState = () => {
      const p = window.location.pathname;
      setRoute(['/admin', '/staff', '/owner', '/desk', '/landlord'].includes(p) ? p : '/');
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = (path: string) => {
    const normalized = path.startsWith('/') ? path : `/${path}`;
    if (window.location.pathname !== normalized) {
      window.history.pushState({}, '', normalized);
    }
    setRoute(normalized);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Persist to localStorage
  useEffect(() => localStorage.setItem(`${STORAGE_PREFIX}users`, JSON.stringify(users)), [users]);
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}current_user_id`, JSON.stringify(currentUserId)),
    [currentUserId]
  );
  useEffect(() => localStorage.setItem(`${STORAGE_PREFIX}hotels`, JSON.stringify(hotels)), [hotels]);
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}restaurants`, JSON.stringify(restaurants)),
    [restaurants]
  );
  useEffect(() => localStorage.setItem(`${STORAGE_PREFIX}malls`, JSON.stringify(malls)), [malls]);
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}apartments`, JSON.stringify(apartments)),
    [apartments]
  );
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}inquiries`, JSON.stringify(inquiries)),
    [inquiries]
  );
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}concierge_orders`, JSON.stringify(conciergeOrders)),
    [conciergeOrders]
  );
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}bookings`, JSON.stringify(bookings)),
    [bookings]
  );
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}expenses`, JSON.stringify(expenses)),
    [expenses]
  );
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}receptionists`, JSON.stringify(receptionists)),
    [receptionists]
  );
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}ad_campaigns`, JSON.stringify(adCampaigns)),
    [adCampaigns]
  );
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}notifications`, JSON.stringify(notifications)),
    [notifications]
  );
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}settings`, JSON.stringify(settings)),
    [settings]
  );
  useEffect(
    () => localStorage.setItem(`${STORAGE_PREFIX}low_data`, JSON.stringify(lowDataMode)),
    [lowDataMode]
  );

  const currentUser = users.find((u) => u.id === currentUserId) || users[0];

  const addNotification = (
    title: string,
    message: string,
    type: NotificationItem['type'] = 'booking',
    bookingCode?: string,
    channel: NotificationItem['channel'] = 'sms_alert'
  ) => {
    const item: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      tenant_id: PLATFORM_TENANT_ID,
      userId: currentUser.id,
      title,
      message,
      type,
      channel,
      timestamp: new Date().toISOString(),
      read: false,
      bookingCode,
    };
    setNotifications((prev) => [item, ...prev]);
  };

  const markNotificationAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const switchRoleUser = (user: User, targetRoute?: string) => {
    setImpersonation(null);
    setCurrentUserId(user.id);
    if (targetRoute) {
      navigate(targetRoute);
    }
  };

  const startImpersonation = (targetUser: User, targetRoute: string) => {
    const adminId = impersonation ? impersonation.originalAdminId : currentUser.id;
    setImpersonation({
      originalAdminId: adminId,
      targetUser,
      targetRoute,
    });
    setCurrentUserId(targetUser.id);
    navigate(targetRoute);
  };

  const exitImpersonation = () => {
    if (impersonation) {
      setCurrentUserId(impersonation.originalAdminId);
      setImpersonation(null);
      navigate('/admin');
    }
  };

  const addUser = (user: User) => {
    setUsers((prev) => [user, ...prev]);
    setCurrentUserId(user.id);
  };

  const toggleUserBan = (userId: string) => {
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, isBanned: !u.isBanned } : u)));
  };

  const addStaffMember = (
    name: string,
    email: string,
    phone: string,
    permissions: StaffPermission[]
  ) => {
    const staff: User = {
      id: `user-staff-${Date.now()}`,
      tenant_id: PLATFORM_TENANT_ID,
      name,
      email,
      phone,
      role: 'staff',
      permissions,
      noShowCount: 0,
      isBanned: false,
      createdAt: new Date().toISOString(),
    };
    setUsers((prev) => [staff, ...prev]);
  };

  const toggleStaffPermission = (userId: string, permission: StaffPermission) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const current = u.permissions || [];
        const updated = current.includes(permission)
          ? current.filter((p) => p !== permission)
          : [...current, permission];
        return { ...u, permissions: updated };
      })
    );
  };

  const updateCMS = (patch: Partial<SiteCMS>) => {
    setSettings((prev) => ({
      ...prev,
      cms: {
        ...prev.cms,
        ...patch,
        socialLinks: patch.socialLinks
          ? { ...prev.cms.socialLinks, ...patch.socialLinks }
          : prev.cms.socialLinks,
      },
    }));
  };

  const updateCommissionRate = (rate: number) => {
    setSettings((prev) => ({ ...prev, commissionRate: rate }));
  };

  // Hotels & 3D Media
  const addHotel = (
    hotelData: Omit<Hotel, 'id' | 'hotel_id' | 'tenant_id' | 'createdAt' | 'status'>
  ) => {
    const id = `hotel-${Date.now()}`;
    const tenantId = `tenant-${Date.now()}`;
    const newHotel: Hotel = {
      ...hotelData,
      id,
      hotel_id: id,
      tenant_id: tenantId,
      status: currentUser.role === 'super_admin' ? 'approved' : 'pending',
      createdAt: new Date().toISOString(),
      rooms: hotelData.rooms.map((r) => ({ ...r, hotelId: id, hotel_id: id, tenant_id: tenantId })),
    };
    setHotels((prev) => [newHotel, ...prev]);
  };

  const updateHotel = (hotelId: string, patch: Partial<Hotel>) => {
    setHotels((prev) => prev.map((h) => (h.id === hotelId ? { ...h, ...patch } : h)));
  };

  const deleteHotel = (hotelId: string) => {
    setHotels((prev) => prev.filter((h) => h.id !== hotelId));
  };

  const approveHotel = (hotelId: string) => updateHotel(hotelId, { status: 'approved' });
  const rejectHotel = (hotelId: string) => updateHotel(hotelId, { status: 'rejected' });
  const toggleHotelSponsored = (hotelId: string) => {
    setHotels((prev) =>
      prev.map((h) => (h.id === hotelId ? { ...h, isSponsored: !h.isSponsored } : h))
    );
  };
  const setHotelPayoutMode = (hotelId: string, payoutMode: PayoutMode) => {
    updateHotel(hotelId, { payoutMode });
  };

  const addRoom = (hotelId: string, roomData: Omit<Room, 'id' | 'hotel_id' | 'tenant_id'>) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        const newRoom: Room = {
          ...roomData,
          id: `room-${Date.now()}`,
          hotelId,
          hotel_id: hotelId,
          tenant_id: h.tenant_id,
        };
        return { ...h, rooms: [...h.rooms, newRoom] };
      })
    );
  };

  const updateRoom = (hotelId: string, roomId: string, patch: Partial<Room>) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          rooms: h.rooms.map((r) => (r.id === roomId ? { ...r, ...patch } : r)),
        };
      })
    );
  };

  const blockRoomDate = (hotelId: string, roomId: string, date: string) => {
    setHotels((prev) =>
      prev.map((h) => {
        if (h.id !== hotelId) return h;
        return {
          ...h,
          rooms: h.rooms.map((r) => {
            if (r.id !== roomId) return r;
            const exists = r.blockedDates.includes(date);
            return {
              ...r,
              blockedDates: exists
                ? r.blockedDates.filter((d) => d !== date)
                : [...r.blockedDates, date],
            };
          }),
        };
      })
    );
  };

  // Bookings & Front Desk
  const addBooking = (booking: Booking) => {
    setBookings((prev) => [booking, ...prev]);
  };

  const createWalkInBooking = ({
    hotel,
    room,
    guestName,
    guestPhone,
    checkInDate,
    checkOutDate,
    nights,
    guests,
    paymentCollected,
  }: {
    hotel: Hotel;
    room: Room;
    guestName: string;
    guestPhone: string;
    checkInDate: string;
    checkOutDate: string;
    nights: number;
    guests: number;
    paymentCollected: boolean;
  }): Booking => {
    const code = generateBookingNumber();
    const roomRateTotal = room.pricePerNight * Math.max(1, nights);
    const booking: Booking = {
      id: `walkin-${Date.now()}`,
      tenant_id: hotel.tenant_id,
      hotel_id: hotel.hotel_id,
      bookingCode: code,
      qrToken: `PALMNESTS-QR-${code}`,
      qrUsed: false,
      source: 'walk_in',
      hotelId: hotel.id,
      hotelName: hotel.name,
      hotelArea: hotel.area,
      roomId: room.id,
      roomName: room.name,
      roomPhoto: room.photos[0] || hotel.featuredImage,
      userId: `walkin-${Date.now()}`,
      userName: guestName,
      userPhone: guestPhone,
      userEmail: 'walkin@frontdesk.palmnests',
      checkInDate,
      checkOutDate,
      nights: Math.max(1, nights),
      guests,
      pricePerNight: room.pricePerNight,
      roomRateTotal,
      serviceFee: 0,
      totalAmount: roomRateTotal,
      amountPaid: paymentCollected ? roomRateTotal : 0,
      balanceDueAtHotel: paymentCollected ? 0 : roomRateTotal,
      paymentMethod: 'cash_or_pos_front_desk',
      status: 'confirmed_paid',
      createdAt: new Date().toISOString(),
    };
    setBookings((prev) => [booking, ...prev]);
    return booking;
  };

  const verifyQrOrCode = (codeOrToken: string, deskHotelId: string) => {
    const clean = codeOrToken.trim().toUpperCase();
    const matched = bookings.find(
      (b) =>
        b.bookingCode.toUpperCase() === clean ||
        b.qrToken.toUpperCase() === clean ||
        clean.includes(b.bookingCode.toUpperCase())
    );
    const result = verifyOneTimeQr(matched, deskHotelId);
    return { ...result, booking: matched };
  };

  const approveQrCheckIn = (bookingId: string) => {
    const target = bookings.find((b) => b.id === bookingId);
    if (!target) {
      return { success: false, message: 'Booking not found.' };
    }
    if (target.qrUsed || target.status === 'checked_in') {
      return {
        success: false,
        message: 'QR Code Already Used / Expired',
        booking: target,
      };
    }
    const nowIso = new Date().toISOString();
    const updatedBooking: Booking = {
      ...target,
      status: 'checked_in',
      qrUsed: true,
      qrUsedAt: nowIso,
      checkedInAt: nowIso,
    };
    setBookings((prev) => prev.map((b) => (b.id === bookingId ? updatedBooking : b)));
    addNotification(
      'Check-In Approved at Front Desk',
      `Welcome to ${target.hotelName}! Your one-time QR code (${target.bookingCode}) has been verified and invalidated.`,
      'booking',
      target.bookingCode,
      'in_app'
    );
    return {
      success: true,
      message: `Check-in approved for ${target.userName}. One-time QR (${target.bookingCode}) is now marked USED.`,
      booking: updatedBooking,
    };
  };

  const cancelBooking = (bookingId: string) => {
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
      `Reservation ${target.bookingCode} at ${target.hotelName} was cancelled. ${evaluation.policyNote}`,
      'cancellation',
      target.bookingCode,
      'sms_alert'
    );
  };

  // Expenses & Receptionists
  const addHotelExpense = (expense: Omit<HotelExpense, 'id'>) => {
    setExpenses((prev) => [{ ...expense, id: `exp-${Date.now()}` }, ...prev]);
  };

  const deleteHotelExpense = (expenseId: string) => {
    setExpenses((prev) => prev.filter((e) => e.id !== expenseId));
  };

  const addReceptionist = (
    hotelId: string,
    tenantId: string,
    name: string,
    email: string,
    phone: string
  ) => {
    const rec: ReceptionistStaff = {
      id: `rec-${Date.now()}`,
      hotel_id: hotelId,
      tenant_id: tenantId,
      name,
      email,
      phone,
      status: 'approved',
      earningsHidden: true,
      createdAt: new Date().toISOString(),
    };
    setReceptionists((prev) => [rec, ...prev]);
    // Also add corresponding login user for demo switcher
    setUsers((prev) => [
      ...prev,
      {
        id: `user-desk-${Date.now()}`,
        tenant_id: tenantId,
        hotel_id: hotelId,
        name: `${name} (Front Desk)`,
        email,
        phone,
        role: 'receptionist',
        noShowCount: 0,
        isBanned: false,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  const updateReceptionistStatus = (id: string, status: ReceptionistStaff['status']) => {
    setReceptionists((prev) => prev.map((r) => (r.id === id ? { ...r, status } : r)));
  };

  const removeReceptionist = (id: string) => {
    setReceptionists((prev) => prev.filter((r) => r.id !== id));
  };

  // Dining, Malls & Concierge Orders
  const addRestaurant = (rest: Omit<Restaurant, 'id' | 'tenant_id'>) => {
    setRestaurants((prev) => [
      { ...rest, id: `rest-${Date.now()}`, tenant_id: `tenant-rest-${Date.now()}` },
      ...prev,
    ]);
  };

  const toggleRestaurantSponsored = (id: string) => {
    setRestaurants((prev) =>
      prev.map((r) => (r.id === id ? { ...r, isSponsored: !r.isSponsored } : r))
    );
  };

  const approveRestaurant = (id: string) => {
    setRestaurants((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'approved' } : r))
    );
  };

  const deleteRestaurant = (id: string) => {
    setRestaurants((prev) => prev.filter((r) => r.id !== id));
  };

  const addMall = (mall: Omit<ShoppingMall, 'id' | 'tenant_id'>) => {
    setMalls((prev) => [
      { ...mall, id: `mall-${Date.now()}`, tenant_id: `tenant-mall-${Date.now()}` },
      ...prev,
    ]);
  };

  const toggleMallSponsored = (id: string) => {
    setMalls((prev) => prev.map((m) => (m.id === id ? { ...m, isSponsored: !m.isSponsored } : m)));
  };

  const deleteMall = (id: string) => {
    setMalls((prev) => prev.filter((m) => m.id !== id));
  };

  const submitConciergeOrder = (
    orderData: Omit<ConciergeOrder, 'id' | 'orderCode' | 'tenant_id' | 'status' | 'createdAt'>
  ): ConciergeOrder => {
    const orderCode = `CNG-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: ConciergeOrder = {
      ...orderData,
      id: `ord-${Date.now()}`,
      orderCode,
      tenant_id: PLATFORM_TENANT_ID,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    setConciergeOrders((prev) => [newOrder, ...prev]);
    addNotification(
      `Concierge Order Received (${orderCode})`,
      `Your ${orderData.sourceType === 'restaurant' ? 'food' : 'mall'} order from ${orderData.vendorName} is in our concierge fulfillment queue.`,
      'concierge',
      orderCode,
      'in_app'
    );
    return newOrder;
  };

  const updateConciergeOrderStatus = (orderId: string, status: ConciergeOrderStatus) => {
    setConciergeOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));
    const ord = conciergeOrders.find((o) => o.id === orderId);
    if (ord) {
      addNotification(
        `Concierge Update: ${status}`,
        `Order ${ord.orderCode} from ${ord.vendorName} is now "${status}".`,
        'concierge',
        ord.orderCode,
        'in_app'
      );
    }
  };

  // Apartments & Inquiries
  const addApartment = (apt: Omit<ApartmentListing, 'id' | 'createdAt'>) => {
    setApartments((prev) => [
      { ...apt, id: `apt-${Date.now()}`, createdAt: new Date().toISOString() },
      ...prev,
    ]);
  };

  const updateApartment = (id: string, patch: Partial<ApartmentListing>) => {
    setApartments((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
  };

  const deleteApartment = (id: string) => {
    setApartments((prev) => prev.filter((a) => a.id !== id));
  };

  const toggleApartmentSponsored = (id: string) => {
    setApartments((prev) =>
      prev.map((a) => (a.id === id ? { ...a, isSponsored: !a.isSponsored } : a))
    );
  };

  const submitLandlordInquiry = (
    inq: Omit<LandlordInquiry, 'id' | 'tenant_id' | 'status' | 'createdAt'>
  ) => {
    const record: LandlordInquiry = {
      ...inq,
      id: `inq-${Date.now()}`,
      tenant_id: PLATFORM_TENANT_ID,
      status: 'new',
      createdAt: new Date().toISOString(),
    };
    setInquiries((prev) => [record, ...prev]);
  };

  const updateInquiryStatus = (id: string, status: LandlordInquiry['status']) => {
    setInquiries((prev) => prev.map((i) => (i.id === id ? { ...i, status } : i)));
  };

  // Sponsored Ad Campaigns
  const addAdCampaign = (
    campaign: Omit<SponsoredAdCampaign, 'id' | 'tenant_id' | 'sentCount' | 'createdAt'>
  ) => {
    setAdCampaigns((prev) => [
      {
        ...campaign,
        id: `ad-${Date.now()}`,
        tenant_id: PLATFORM_TENANT_ID,
        sentCount: 0,
        createdAt: new Date().toISOString(),
      },
      ...prev,
    ]);
  };

  const toggleAdCampaign = (id: string) => {
    setAdCampaigns((prev) => prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c)));
  };

  const dispatchAdCampaignNow = (id: string) => {
    const target = adCampaigns.find((c) => c.id === id);
    if (!target) return;
    setAdCampaigns((prev) =>
      prev.map((c) => (c.id === id ? { ...c, sentCount: c.sentCount + 1 } : c))
    );
    addNotification(
      `Sponsored Offer: ${target.title}`,
      `${target.message} (${target.vendorName} • ${target.window})`,
      'sponsored_ad',
      undefined,
      'in_app'
    );
  };

  const addReview = (reviewData: Omit<Review, 'id' | 'date'>) => {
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
    } else if (reviewData.targetType === 'restaurant') {
      setRestaurants((prev) =>
        prev.map((r) => {
          if (r.id !== reviewData.targetId) return r;
          const newCount = r.reviewCount + 1;
          const newRating = Number(
            ((r.rating * r.reviewCount + reviewData.rating) / newCount).toFixed(1)
          );
          return { ...r, rating: newRating, reviewCount: newCount };
        })
      );
    }
  };

  return (
    <PalmnestsContext.Provider
      value={{
        users,
        currentUser,
        impersonation,
        hotels,
        restaurants,
        malls,
        apartments,
        inquiries,
        conciergeOrders,
        bookings,
        expenses,
        receptionists,
        adCampaigns,
        notifications,
        settings,
        lowDataMode,
        route,
        navigate,
        setLowDataMode,
        switchRoleUser,
        startImpersonation,
        exitImpersonation,
        addUser,
        toggleUserBan,
        addStaffMember,
        toggleStaffPermission,
        updateCMS,
        updateCommissionRate,
        addHotel,
        updateHotel,
        deleteHotel,
        approveHotel,
        rejectHotel,
        toggleHotelSponsored,
        setHotelPayoutMode,
        addRoom,
        updateRoom,
        blockRoomDate,
        addBooking,
        createWalkInBooking,
        verifyQrOrCode,
        approveQrCheckIn,
        cancelBooking,
        addHotelExpense,
        deleteHotelExpense,
        addReceptionist,
        updateReceptionistStatus,
        removeReceptionist,
        addRestaurant,
        toggleRestaurantSponsored,
        approveRestaurant,
        deleteRestaurant,
        addMall,
        toggleMallSponsored,
        deleteMall,
        submitConciergeOrder,
        updateConciergeOrderStatus,
        addApartment,
        updateApartment,
        deleteApartment,
        toggleApartmentSponsored,
        submitLandlordInquiry,
        updateInquiryStatus,
        addAdCampaign,
        toggleAdCampaign,
        dispatchAdCampaignNow,
        addNotification,
        markNotificationAsRead,
        addReview,
      }}
    >
      {children}
    </PalmnestsContext.Provider>
  );
};

export function usePalmnests() {
  const ctx = useContext(PalmnestsContext);
  if (!ctx) throw new Error('usePalmnests must be used within PalmnestsProvider');
  return ctx;
}
