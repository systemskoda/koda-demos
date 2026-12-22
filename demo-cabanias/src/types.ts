export type Unit = {
  id: string;
  name: string;
  description: string;
  capacityLabel: string;
  maxGuests: number;
  beds: string;
  size: string;
  priceMultiplier: number;
  amenities: string[];
  images: string[];
  highlight?: string;
};

export type BookingStatus = 'pending' | 'confirmed' | 'blocked' | 'cancelled';

export type Booking = {
  id: string;
  unitId: string;
  guestName: string;
  guestPhone: string;
  guestEmail: string;
  checkIn: string; // YYYY-MM-DD
  checkOut: string; // YYYY-MM-DD
  guests: number;
  total: number;
  deposit: number;
  notes: string;
  status: BookingStatus;
  createdAt: string;
  source: 'web' | 'admin';
};

export type SiteConfig = {
  complexName: string;
  destination: string;
  whatsapp: string;
  baseRate: number;
};

export type SearchParams = {
  checkIn: string;
  checkOut: string;
  adults: number;
  children: number;
};
