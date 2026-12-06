export type StateSlug = 'Uttarakhand' | 'Rajasthan' | 'Himachal Pradesh';

export type StayTier = 'Boutique Homestay' | '4-Star Heritage & Resort' | 'Luxury Mountain Retreat';

export type TransportMode = 'Private Innova Crysta' | 'Volvo + Local Cab' | 'Self-Drive SUV';

export type TripPace = 'Relaxed' | 'Balanced' | 'Adventure';

export interface ItineraryDay {
  day: number;
  title: string;
  location: string;
  morning: string;
  afternoon: string;
  evening: string;
  stay: string;
  meals: string;
}

export interface TravelPackage {
  id: string;
  slug: string;
  state: StateSlug;
  title: string;
  subtitle: string;
  durationDays: number;
  durationNights: number;
  basePricePerPerson: number;
  routeSummary: string;
  bestSeason: string;
  groupSize: string;
  image: string;
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: ItineraryDay[];
}

export interface StateOverview {
  state: StateSlug;
  tagline: string;
  description: string;
  image: string;
  bestMonths: string;
  ncrTravelTime: string;
  signatureCircuits: string[];
  popularActivities: {
    id: string;
    title: string;
    location: string;
    duration: string;
    costPerPerson: number;
    pace: TripPace;
    description: string;
  }[];
}

export interface StateReview {
  id: string;
  state: StateSlug;
  reviewerName: string;
  reviewerCity: string;
  packageName: string;
  travelMonth: string;
  rating: number;
  title: string;
  comment: string;
  verifiedBooking: boolean;
  helpfulCount: number;
}

export interface CustomItineraryDraft {
  id: string;
  name: string;
  state: StateSlug;
  startDate: string;
  days: number;
  travellers: number;
  stayTier: StayTier;
  transport: TransportMode;
  pace: TripPace;
  pickupCity: string;
  dayPlans: ItineraryDay[];
  selectedAddonIds: string[];
  totalPrice: number;
  pricePerPerson: number;
}

export type PaymentMethod = 'UPI' | 'Card' | 'NetBanking';

export type PaymentPlan = 'Full Payment' | '25% Advance Deposit';

export interface PackingChecklistItem {
  id: string;
  label: string;
  checked: boolean;
}

export interface BookingRecord {
  bookingRef: string;
  createdAt: string;
  state: StateSlug;
  tripTitle: string;
  sourceType: 'Curated Package' | 'Custom Itinerary';
  startDate: string;
  days: number;
  nights: number;
  travellers: number;
  stayTier: StayTier;
  transport: TransportMode;
  pickupCity: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  specialRequests: string;
  itinerary: ItineraryDay[];
  addons: string[];
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  paidAmount: number;
  balanceDue: number;
  paymentMethod: PaymentMethod;
  paymentPlan: PaymentPlan;
  paymentStatus: 'Paid in Full' | 'Advance Paid (25%)';
  tripStatus: 'Confirmed' | 'Reschedule Requested' | 'Cancelled';
  checklist: PackingChecklistItem[];
}
