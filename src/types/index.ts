export type UserRole = 'guest' | 'owner' | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  noShowCount: number;
  isBanned: boolean;
  avatar?: string;
  createdAt: string;
}

export type LafiaArea = 
  | 'GRA' 
  | 'Jos Road' 
  | 'Shendam Road' 
  | 'Bukan Sidi' 
  | 'College of Agriculture Area' 
  | 'Doma Road' 
  | 'Makurdi Bypass'
  | 'Government House Area';

export interface Room {
  id: string;
  hotelId: string;
  name: string;
  type: 'standard' | 'deluxe' | 'executive' | 'presidential_suite';
  pricePerNight: number; // in NGN
  bedSize: string; // e.g. "King Size", "Queen Size"
  maxGuests: number;
  appliances: string[]; // e.g. ["Dual Inverter AC", "55' Smart TV (DSTV)", "Mini Fridge", "Electric Kettle", "Water Heater", "Workstation"]
  amenities: string[];
  photos: string[];
  panorama360: {
    imageUrl: string;
    caption: string;
    lowResPlaceholder?: string;
  };
  totalInventory: number;
  blockedDates: string[]; // ISO Date strings 'YYYY-MM-DD'
}

export interface Hotel {
  id: string;
  name: string;
  tagline: string;
  description: string;
  address: string;
  area: LafiaArea;
  rating: number;
  reviewCount: number;
  featuredImage: string;
  gallery: string[];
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
  | 'hold_fee_pay_at_hotel';

export type BookingStatus = 
  | 'locked' // temporary 10-minute hold while paying
  | 'confirmed_paid' // fully paid via Paystack
  | 'hold_active' // pay-at-hotel hold active (1 hour)
  | 'hold_expired' // 1 hour elapsed without check-in
  | 'checked_in' // guest arrived and code verified
  | 'completed' // stay completed (eligible for review)
  | 'cancelled' // cancelled by guest or owner
  | 'refunded'; // refund processed

export interface Booking {
  id: string;
  bookingCode: string; // e.g. "PLM-LAF-8921"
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
  lockExpiresAt?: number; // timestamp in ms (10 min)
  holdExpiresAt?: number; // timestamp in ms (1 hr)
  checkedInAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  refundAmount?: number;
  refundStatus?: 'none' | 'full' | 'partial';
  createdAt: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: 'Local Delicacies' | 'Rice & Pastas' | 'Grills & Suya' | 'Small Chops' | 'Drinks & Wine';
  price: number; // NGN
  description: string;
  isPopular?: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  tagline: string;
  cuisine: string;
  description: string;
  area: LafiaArea;
  address: string;
  openingHours: string;
  priceRange: '₦' | '₦₦' | '₦₦₦';
  rating: number;
  reviewCount: number;
  featuredImage: string;
  phone: string;
  menu: MenuItem[];
  status: 'approved' | 'pending';
}

export interface Review {
  id: string;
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
  userId: string;
  title: string;
  message: string;
  type: 'booking' | 'hold' | 'reminder' | 'cancellation' | 'refund' | 'sms_alert';
  channel: 'in_app' | 'sms' | 'email' | 'sms_alert';
  timestamp: string;
  read: boolean;
  bookingCode?: string;
}

export interface SystemSettings {
  commissionRate: number; // 0.10 to 0.15 (10% to 15%)
  secureHoldFeeFlat: number; // e.g. 2500 NGN
  secureHoldDurationMinutes: number; // 60 minutes
  lockDurationMinutes: number; // 10 minutes
}
