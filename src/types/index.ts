export type UserRole =
  | 'guest'
  | 'super_admin'
  | 'staff'
  | 'hotel_owner'
  | 'receptionist'
  | 'landlord';

export type StaffPermission =
  | 'manage_concierge_orders'
  | 'upload_3d_media'
  | 'approve_listings'
  | 'manage_adverts'
  | 'view_commissions';

export type PayoutMode = 'paystack_subaccount' | 'escrow_hold';

export interface User {
  id: string;
  tenant_id: string;
  hotel_id?: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  permissions?: StaffPermission[];
  noShowCount: number;
  isBanned: boolean;
  avatar?: string;
  createdAt: string;
}

export type LocationArea =
  | 'GRA'
  | 'Jos Road'
  | 'Shendam Road'
  | 'Bukan Sidi'
  | 'College of Agriculture Area'
  | 'Doma Road'
  | 'Makurdi Bypass'
  | 'Government House Area';

// Alias retained for backwards compatibility with internal components
export type LafiaArea = LocationArea;

export interface RoomArea3D {
  id: string;
  label: string; // e.g., "Master Suite", "Bathroom", "Parlour / Lounge"
  doorButtonLabel: string; // e.g., "Open Door → Bathroom"
  imageUrl: string;
  caption: string;
}

export interface Room {
  id: string;
  hotelId: string;
  hotel_id: string;
  tenant_id: string;
  name: string;
  type: 'standard' | 'deluxe' | 'executive' | 'presidential_suite';
  pricePerNight: number; // in NGN
  bedSize: string;
  sizeSqm: number; // e.g., 38 sqm
  maxGuests: number;
  appliances: string[];
  gadgetBrands: string[]; // e.g., ["LG Dual Inverter AC", 'Hisense 55" 4K Smart TV', "Thermocool Mini-Bar"]
  amenities: string[];
  photos: string[];
  panorama360: {
    imageUrl: string;
    caption: string;
    lowResPlaceholder?: string;
  };
  areas3D: RoomArea3D[];
  totalInventory: number;
  blockedDates: string[]; // ISO Date strings 'YYYY-MM-DD'
}

export interface Hotel {
  id: string;
  hotel_id: string;
  tenant_id: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  area: LocationArea;
  rating: number;
  reviewCount: number;
  featuredImage: string;
  gallery: string[];
  isSponsored: boolean;
  payoutMode: PayoutMode;
  whiteLabelSlug: string;
  amenities: {
    wifi: boolean;
    ac: boolean;
    generator247: boolean;
    solarBackup: boolean;
    runningWater: boolean;
    parking: boolean;
    security247: boolean;
    swimmingPool: boolean;
    restaurant: boolean;
    barLounge: boolean;
    conferenceHall: boolean;
  };
  location: {
    lat: number;
    lng: number;
    landmark: string;
    distanceFromCenterKm: number;
  };
  contactPhone: string;
  ownerId: string;
  status: 'approved' | 'pending' | 'rejected';
  rooms: Room[];
  createdAt: string;
}

export type PaymentMethod =
  | 'paystack_card'
  | 'paystack_transfer'
  | 'paystack_ussd'
  | 'hold_fee_pay_at_hotel'
  | 'cash_or_pos_front_desk';

export type BookingStatus =
  | 'locked'
  | 'confirmed_paid'
  | 'hold_active'
  | 'hold_expired'
  | 'checked_in'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export type BookingSource = 'app' | 'walk_in';

export interface Booking {
  id: string;
  tenant_id: string;
  hotel_id: string;
  bookingCode: string; // e.g. "PN-84920"
  qrToken: string;
  qrUsed: boolean;
  qrUsedAt?: string;
  source: BookingSource;
  hotelId: string;
  hotelName: string;
  hotelArea: string;
  roomId: string;
  roomName: string;
  roomPhoto: string;
  userId: string;
  userName: string;
  userPhone: string;
  userEmail: string;
  selfiePreviewUrl?: string;
  checkInDate: string; // YYYY-MM-DD
  checkOutDate: string; // YYYY-MM-DD
  nights: number;
  guests: number;
  pricePerNight: number;
  roomRateTotal: number;
  serviceFee: number;
  totalAmount: number;
  amountPaid: number;
  balanceDueAtHotel: number;
  paymentMethod: PaymentMethod;
  status: BookingStatus;
  lockExpiresAt?: number;
  holdExpiresAt?: number;
  checkedInAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  refundAmount?: number;
  refundStatus?: 'none' | 'full' | 'partial';
  createdAt: string;
}

export type ExpenseCategory =
  | 'diesel'
  | 'laundry'
  | 'maintenance'
  | 'utilities'
  | 'supplies'
  | 'other';

export interface HotelExpense {
  id: string;
  hotel_id: string;
  tenant_id: string;
  category: ExpenseCategory;
  description: string;
  amount: number;
  date: string; // YYYY-MM-DD
  loggedBy: string;
}

export interface ReceptionistStaff {
  id: string;
  hotel_id: string;
  tenant_id: string;
  name: string;
  email: string;
  phone: string;
  status: 'approved' | 'pending' | 'revoked';
  earningsHidden: true;
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category:
    | 'Local Delicacies'
    | 'Rice & Pastas'
    | 'Grills & Suya'
    | 'Small Chops'
    | 'Drinks & Wine';
  price: number;
  description: string;
  isPopular?: boolean;
}

export interface Restaurant {
  id: string;
  tenant_id: string;
  name: string;
  tagline: string;
  cuisine: string;
  description: string;
  area: LocationArea;
  address: string;
  openingHours: string;
  priceRange: '₦' | '₦₦' | '₦₦₦';
  rating: number;
  reviewCount: number;
  featuredImage: string;
  phone: string;
  isSponsored: boolean;
  menu: MenuItem[];
  status: 'approved' | 'pending';
}

export interface MallItem {
  id: string;
  name: string;
  category: 'Groceries & Snacks' | 'Pharmacy & Care' | 'Electronics & Chargers' | 'Fashion & Essentials' | 'Drinks & Hampers';
  price: number;
  description: string;
  inStock: boolean;
}

export interface ShoppingMall {
  id: string;
  tenant_id: string;
  name: string;
  tagline: string;
  category: string;
  description: string;
  area: LocationArea;
  address: string;
  openingHours: string;
  rating: number;
  reviewCount: number;
  featuredImage: string;
  phone: string;
  isSponsored: boolean;
  status: 'approved' | 'pending';
  items: MallItem[];
}

export type ConciergeOrderStatus =
  | 'Pending'
  | 'Purchasing'
  | 'Out for Delivery'
  | 'Delivered';

export interface ConciergeOrderItem {
  id: string;
  name: string;
  price: number;
  qty: number;
}

export interface ConciergeOrder {
  id: string;
  orderCode: string;
  tenant_id: string;
  hotel_id?: string;
  sourceType: 'restaurant' | 'mall';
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
  status: ConciergeOrderStatus;
  notes?: string;
  createdAt: string;
}

export interface ApartmentListing {
  id: string;
  tenant_id: string;
  landlordId: string;
  landlordName: string;
  name: string;
  tagline: string;
  description: string;
  area: LocationArea;
  address: string;
  bedrooms: number;
  bathrooms: number;
  sizeSqm: number;
  monthlyRent: number;
  annualRent: number;
  isSponsored: boolean;
  status: 'approved' | 'pending';
  featuredImage: string;
  photos: string[];
  panorama360Url: string;
  gadgetBrands: string[];
  availableFrom: string;
  createdAt: string;
}

export interface LandlordInquiry {
  id: string;
  tenant_id: string;
  name: string;
  email: string;
  phone: string;
  propertyTitle: string;
  location: string;
  propertyType: 'Serviced Apartment' | 'Self-Contain' | '2-3 Bedroom Flat' | 'Duplex / Estate House';
  unitsCount: number;
  details: string;
  status: 'new' | 'contacted' | 'converted';
  createdAt: string;
}

export interface SponsoredAdCampaign {
  id: string;
  tenant_id: string;
  title: string;
  message: string;
  vendorName: string;
  window: 'Breakfast (8:00 AM)' | 'Lunch (1:00 PM)' | 'Dinner (7:00 PM)' | 'Late Night (9:30 PM)' | 'Check-In Welcome';
  active: boolean;
  sentCount: number;
  createdAt: string;
}

export interface Review {
  id: string;
  tenant_id?: string;
  targetId: string;
  targetType: 'hotel' | 'restaurant';
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  tags: string[];
  date: string;
  verifiedStay: boolean;
}

export interface NotificationItem {
  id: string;
  tenant_id?: string;
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'hold' | 'reminder' | 'cancellation' | 'refund' | 'sms_alert' | 'concierge' | 'sponsored_ad';
  channel: 'in_app' | 'sms' | 'email' | 'sms_alert';
  timestamp: string;
  read: boolean;
  bookingCode?: string;
}

export interface SiteCMS {
  heroHeadline: string;
  heroSubheadline: string;
  supportPhone: string;
  supportWhatsApp: string;
  contactEmail: string;
  socialLinks: {
    instagram: string;
    x: string;
    facebook: string;
    tiktok: string;
  };
  apartmentsLive: boolean;
  dailyAdCap: number; // default 3, max 5
}

export interface SystemSettings {
  commissionRate: number; // 0.10 to 0.15 (10% to 15%)
  secureHoldFeeFlat: number; // e.g. 2500 NGN
  secureHoldDurationMinutes: number; // 60 minutes
  lockDurationMinutes: number; // 10 minutes
  cms: SiteCMS;
}
