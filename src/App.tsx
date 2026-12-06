import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  Clock,
  MapPin,
  Menu,
  Phone,
  Search,
  ShieldCheck,
  Star,
  Wallet,
  X,
} from 'lucide-react';
import { BookingCheckoutModal, CheckoutTarget } from './components/BookingCheckoutModal';
import {
  computeCustomDraftPricing,
  CustomItineraryPlanner,
} from './components/CustomItineraryPlanner';
import { PackageModal } from './components/PackageModal';
import { SmartImage } from './components/SmartImage';
import { StateReviewsSection } from './components/StateReviewsSection';
import { TripManagerSection } from './components/TripManagerSection';
import {
  COMPANY_INFO,
  generateDefaultCustomDays,
  HERO_IMAGE,
  INITIAL_REVIEWS,
  NOIDA_DESK_IMAGE,
  PACKAGES,
  STATE_OVERVIEWS,
} from './data/travelData';
import {
  BookingRecord,
  CustomItineraryDraft,
  StateReview,
  StateSlug,
  TravelPackage,
} from './types';
import { formatINR, getDefaultStartDate } from './utils/format';

const STORAGE_BOOKINGS_KEY = 'trippy_junction_bookings_v1';
const STORAGE_REVIEWS_KEY = 'trippy_junction_reviews_v1';
const STORAGE_HELPFUL_KEY = 'trippy_junction_helpful_v1';

const STATES: StateSlug[] = ['Uttarakhand', 'Rajasthan', 'Himachal Pradesh'];

const INITIAL_SAMPLE_BOOKING: BookingRecord = {
  bookingRef: 'TJ-2026-4108',
  createdAt: '2026-11-28T10:00:00.000Z',
  state: 'Uttarakhand',
  tripTitle: 'Rishikesh Ganga & Mussoorie Ridge Escape',
  sourceType: 'Curated Package',
  startDate: getDefaultStartDate(),
  days: 5,
  nights: 4,
  travellers: 2,
  stayTier: '4-Star Heritage & Resort',
  transport: 'Private Innova Crysta',
  pickupCity: 'Noida Sector 76 (Near Hanuman Mandir)',
  customerName: 'Aarav Malhotra',
  customerPhone: '9811044210',
  customerEmail: 'aarav.malhotra@example.com',
  specialRequests: 'Early morning departure from Sector 76 at 6:15 AM.',
  itinerary: PACKAGES[0].itinerary,
  addons: ['16 km Shivpuri Ganga River Rafting'],
  subtotal: 29600,
  gstAmount: 1480,
  totalAmount: 31080,
  paidAmount: 7770,
  balanceDue: 23310,
  paymentMethod: 'UPI',
  paymentPlan: '25% Advance Deposit',
  paymentStatus: 'Advance Paid (25%)',
  tripStatus: 'Confirmed',
  checklist: [
    { id: 'c1', label: 'Carry Aadhaar / Driving Licence for hotel check-in', checked: true },
    { id: 'c2', label: 'Pack light fleece jacket for Landour evening ridge walk', checked: false },
    { id: 'c3', label: 'Download offline Rishikesh–Mussoorie map', checked: false },
  ],
};

function createInitialDraft(): CustomItineraryDraft {
  const state: StateSlug = 'Uttarakhand';
  const days = 5;
  const travellers = 2;
  const stayTier = '4-Star Heritage & Resort';
  const transport = 'Private Innova Crysta';
  const selectedAddonIds = ['uk-rafting'];
  const calc = computeCustomDraftPricing(
    state,
    days,
    travellers,
    stayTier,
    transport,
    selectedAddonIds
  );

  return {
    id: 'draft-default',
    name: 'Custom Uttarakhand 5-Day Journey',
    state,
    startDate: getDefaultStartDate(),
    days,
    travellers,
    stayTier,
    transport,
    pace: 'Balanced',
    pickupCity: 'Noida Sector 76 (Near Hanuman Mandir)',
    dayPlans: generateDefaultCustomDays(state, days),
    selectedAddonIds,
    totalPrice: calc.totalPrice,
    pricePerPerson: calc.pricePerPerson,
  };
}

export default function App() {
  const [activeStateTab, setActiveStateTab] = useState<'All States' | StateSlug>('All States');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [selectedPkg, setSelectedPkg] = useState<TravelPackage | null>(null);
  const [checkoutTarget, setCheckoutTarget] = useState<CheckoutTarget | null>(null);

  const [customDraft, setCustomDraft] = useState<CustomItineraryDraft>(createInitialDraft);

  const [bookings, setBookings] = useState<BookingRecord[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_BOOKINGS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return [INITIAL_SAMPLE_BOOKING];
  });

  const [reviews, setReviews] = useState<StateReview[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REVIEWS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage error
    }
    return INITIAL_REVIEWS;
  });

  const [helpfulVotedIds, setHelpfulVotedIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HELPFUL_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // Ignore storage error
    }
    return [];
  });

  const [callbackName, setCallbackName] = useState('');
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackState, setCallbackState] = useState<StateSlug>('Uttarakhand');
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);
  const [callbackError, setCallbackError] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BOOKINGS_KEY, JSON.stringify(bookings));
    } catch {
      // Ignore storage error
    }
  }, [bookings]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(reviews));
    } catch {
      // Ignore storage error
    }
  }, [reviews]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_HELPFUL_KEY, JSON.stringify(helpfulVotedIds));
    } catch {
      // Ignore storage error
    }
  }, [helpfulVotedIds]);

  const stateRatings = useMemo(() => {
    const map: Record<StateSlug, { avg: string; count: number }> = {
      Uttarakhand: { avg: '5.0', count: 0 },
      Rajasthan: { avg: '4.5', count: 0 },
      'Himachal Pradesh': { avg: '5.0', count: 0 },
    };
    STATES.forEach((st) => {
      const items = reviews.filter((r) => r.state === st);
      map[st] = {
        count: items.length,
        avg:
          items.length > 0
            ? (items.reduce((s, r) => s + r.rating, 0) / items.length).toFixed(1)
            : '5.0',
      };
    });
    return map;
  }, [reviews]);

  const overallRating = useMemo(() => {
    if (reviews.length === 0) return '4.9';
    return (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1);
  }, [reviews]);

  const visiblePackages = useMemo(() => {
    if (activeStateTab === 'All States') return PACKAGES;
    return PACKAGES.filter((p) => p.state === activeStateTab);
  }, [activeStateTab]);

  const scrollToSection = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleStateExplore = (st: StateSlug) => {
    setActiveStateTab(st);
    scrollToSection('packages');
  };

  const handleCustomizeFromPackage = (pkg: TravelPackage) => {
    const calc = computeCustomDraftPricing(
      pkg.state,
      pkg.durationDays,
      2,
      '4-Star Heritage & Resort',
      'Private Innova Crysta',
      []
    );
    setCustomDraft({
      id: `custom-from-${pkg.id}`,
      name: `Custom ${pkg.title}`,
      state: pkg.state,
      startDate: getDefaultStartDate(),
      days: pkg.durationDays,
      travellers: 2,
      stayTier: '4-Star Heritage & Resort',
      transport: 'Private Innova Crysta',
      pace: 'Balanced',
      pickupCity: 'Noida Sector 76 (Near Hanuman Mandir)',
      dayPlans: pkg.itinerary.map((d) => ({ ...d })),
      selectedAddonIds: [],
      totalPrice: calc.totalPrice,
      pricePerPerson: calc.pricePerPerson,
    });
    setSelectedPkg(null);
    scrollToSection('planner');
  };

  const handleConfirmBooking = (record: BookingRecord) => {
    setBookings((prev) => [record, ...prev]);
  };

  const handleToggleChecklistItem = (bookingRef: string, itemId: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.bookingRef === bookingRef
          ? {
              ...b,
              checklist: b.checklist.map((item) =>
                item.id === itemId ? { ...item, checked: !item.checked } : item
              ),
            }
          : b
      )
    );
  };

  const handleAddChecklistItem = (bookingRef: string, label: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.bookingRef === bookingRef
          ? {
              ...b,
              checklist: [
                ...b.checklist,
                { id: `chk-${Date.now()}`, label, checked: false },
              ],
            }
          : b
      )
    );
  };

  const handlePayRemainingBalance = (bookingRef: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.bookingRef === bookingRef
          ? {
              ...b,
              paidAmount: b.totalAmount,
              balanceDue: 0,
              paymentStatus: 'Paid in Full',
            }
          : b
      )
    );
  };

  const handleRescheduleDate = (bookingRef: string, newDate: string) => {
    setBookings((prev) =>
      prev.map((b) =>
        b.bookingRef === bookingRef ? { ...b, startDate: newDate } : b
      )
    );
  };

  const handleToggleHelpful = (reviewId: string) => {
    const already = helpfulVotedIds.includes(reviewId);
    setHelpfulVotedIds((prev) =>
      already ? prev.filter((id) => id !== reviewId) : [...prev, reviewId]
    );
    setReviews((prev) =>
      prev.map((r) =>
        r.id === reviewId
          ? { ...r, helpfulCount: r.helpfulCount + (already ? -1 : 1) }
          : r
      )
    );
  };

  const handleCallbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const digits = callbackPhone.replace(/\D/g, '');
    if (!callbackName.trim() || digits.length < 10) {
      setCallbackError('Please enter your name and a valid 10-digit phone number.');
      return;
    }
    setCallbackError('');
    setCallbackSubmitted(true);
    setCallbackName('');
    setCallbackPhone('');
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* Top Bar matching reference screenshot: Brand | Nav Links | Call + Search + Plan */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-xs border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="font-display text-xl sm:text-2xl font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Trippy <span className="text-blue-600">Junction</span>
          </a>

          <nav className="hidden lg:flex items-center gap-7 text-sm font-medium text-slate-700">
            <a
              href="#destinations"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              Destinations
            </a>
            <a
              href="#packages"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              Packages
            </a>
            <a
              href="#planner"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              Customized
            </a>
            <a
              href="#reviews"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              Reviews
            </a>
            <a
              href="#my-trips"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              My Trips
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="hidden sm:inline-flex items-center gap-2.5 pr-2 text-left hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
            >
              <span className="w-9 h-9 rounded-full bg-slate-100 flex items-center justify-center text-slate-700">
                <Phone className="w-4 h-4" />
              </span>
              <span className="leading-tight">
                <span className="block text-[11px] text-slate-500">Call Us</span>
                <span className="block text-xs font-semibold text-slate-900 tabular-nums">
                  {COMPANY_INFO.formattedPhone}
                </span>
              </span>
            </a>

            <button
              type="button"
              onClick={() => scrollToSection('packages')}
              aria-label="Browse packages"
              className="hidden sm:inline-flex w-9 h-9 rounded-full bg-blue-600 text-white items-center justify-center hover:bg-blue-700 transition-colors shrink-0"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => scrollToSection('planner')}
              className="hidden sm:inline-flex px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-full hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
            >
              Plan Trip
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            {[
              { label: 'Destinations', id: 'destinations' },
              { label: 'Packages', id: 'packages' },
              { label: 'Customized Planner', id: 'planner' },
              { label: 'State Reviews', id: 'reviews' },
              { label: 'My Trips', id: 'my-trips' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToSection(item.id)}
                className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-blue-600"
              >
                {item.label}
              </button>
            ))}
            <div className="pt-2 flex items-center justify-between gap-3">
              <a
                href={`tel:${COMPANY_INFO.phone}`}
                className="text-xs font-semibold text-slate-800 tabular-nums"
              >
                Call {COMPANY_INFO.formattedPhone}
              </a>
              <button
                type="button"
                onClick={() => scrollToSection('planner')}
                className="py-2 px-4 text-xs font-semibold text-white bg-blue-600 rounded-full"
              >
                Plan Your Trip
              </button>
            </div>
          </div>
        )}
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section matching reference layout */}
        <section className="relative overflow-hidden bg-gradient-to-br from-white via-sky-50/60 to-blue-100/50 border-b border-slate-200/70">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Column: Breadcrumb, Split-color Headline, Subtext, Dual Pill CTAs, 4 Metric Cards */}
              <div className="lg:col-span-6 space-y-6">
                <nav
                  aria-label="Breadcrumb"
                  className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
                >
                  <span>Home</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <span>Tour Packages</span>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  <span className="text-slate-800 font-medium">Domestic India</span>
                </nav>

                <div className="space-y-3">
                  <p className="text-xs font-semibold tracking-widest uppercase text-blue-600">
                    Domestic Tour Packages · Noida Sector 76 Desk
                  </p>
                  <h1 className="text-[clamp(2.35rem,4.4vw,3.85rem)] font-bold leading-[1.06] tracking-tight text-slate-900 text-balance">
                    India,
                    <span className="block text-blue-600">Planned Your Way</span>
                  </h1>
                  <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                    No fixed departures. No rushed schedules. Just personalized domestic holidays across{' '}
                    <span className="font-medium text-slate-800">Uttarakhand, Rajasthan &amp; Himachal</span>{' '}
                    crafted around your interests, stay tier, and budget—with direct support near Hanuman Mandir, Noida Sector 76.
                  </p>
                </div>

                {/* Dual Action Buttons matching screenshot */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <button
                    type="button"
                    onClick={() => scrollToSection('planner')}
                    className="px-7 py-3.5 text-sm font-semibold text-white bg-blue-600 rounded-full shadow-md shadow-blue-600/20 hover:bg-blue-700 transition-colors whitespace-nowrap shrink-0"
                  >
                    Plan Your Trip
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('packages')}
                    className="px-7 py-3.5 text-sm font-semibold text-blue-600 bg-white border border-blue-200 rounded-full hover:bg-blue-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    Browse Packages
                  </button>
                </div>

                {/* 4 Horizontal Trust / Metric Cards matching bottom-left of screenshot */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4">
                  <div className="bg-white/95 border border-slate-200/80 rounded-2xl p-4 text-center shadow-xs">
                    <div className="w-9 h-9 mx-auto mb-2.5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Briefcase className="w-4 h-4" />
                    </div>
                    <p className="text-xs leading-snug">
                      <span className="font-bold text-blue-600 tabular-nums">12K+</span>{' '}
                      <span className="text-slate-600">Trips Planned</span>
                    </p>
                  </div>

                  <div className="bg-white/95 border border-slate-200/80 rounded-2xl p-4 text-center shadow-xs">
                    <div className="w-9 h-9 mx-auto mb-2.5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <p className="text-xs leading-snug">
                      <span className="font-bold text-blue-600 tabular-nums">24x7</span>{' '}
                      <span className="text-slate-600">On Trip Support</span>
                    </p>
                  </div>

                  <div className="bg-white/95 border border-slate-200/80 rounded-2xl p-4 text-center shadow-xs">
                    <div className="w-9 h-9 mx-auto mb-2.5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Star className="w-4 h-4 fill-blue-600 text-blue-600" />
                    </div>
                    <p className="text-xs leading-snug">
                      <span className="font-bold text-blue-600 tabular-nums">{overallRating}/5</span>{' '}
                      <span className="text-slate-600">Traveler Rating</span>
                    </p>
                  </div>

                  <div className="bg-white/95 border border-slate-200/80 rounded-2xl p-4 text-center shadow-xs">
                    <div className="w-9 h-9 mx-auto mb-2.5 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                      <Wallet className="w-4 h-4" />
                    </div>
                    <p className="text-xs leading-snug">
                      <span className="font-bold text-blue-600 tabular-nums">100%</span>{' '}
                      <span className="text-slate-600">Flexible Planning</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Column: Staggered Photo Collage matching reference screenshot */}
              <div className="lg:col-span-6">
                <div className="grid grid-cols-12 gap-3.5 items-stretch">
                  {/* Tall Left Collage Card: Uttarakhand */}
                  <div className="col-span-7 relative">
                    <button
                      type="button"
                      onClick={() => handleStateExplore('Uttarakhand')}
                      className="group relative w-full h-72 sm:h-88 rounded-2xl overflow-hidden shadow-md block text-left"
                    >
                      <SmartImage
                        src={STATE_OVERVIEWS.Uttarakhand.image}
                        alt="Uttarakhand Ganga River and Himalayan foothills"
                        fallbackLabel="Uttarakhand"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-black/20" />
                      <span className="absolute top-3.5 left-3.5 px-2.5 py-1 rounded-md bg-white/25 backdrop-blur-xs text-[10px] font-semibold tracking-wider uppercase text-white">
                        River &amp; Peaks
                      </span>
                      <div className="absolute bottom-7 left-4 right-4">
                        <span className="text-lg font-bold text-white block">Uttarakhand</span>
                      </div>
                    </button>

                    {/* Floating Rating Card overlapping bottom-left of tall card like screenshot */}
                    <button
                      type="button"
                      onClick={() => scrollToSection('reviews')}
                      className="relative -mt-6 ml-2 sm:ml-3 z-10 bg-white border border-slate-200 rounded-xl px-3.5 py-2.5 shadow-md flex items-center gap-2.5 hover:border-blue-300 transition-colors text-left"
                    >
                      <span className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Star className="w-4 h-4 fill-blue-600" />
                      </span>
                      <span>
                        <span className="block text-xs font-bold text-slate-900 tabular-nums">
                          {overallRating} · Excellent
                        </span>
                        <span className="block text-[11px] text-slate-500 tabular-nums">
                          {reviews.length}+ verified state reviews
                        </span>
                      </span>
                    </button>
                  </div>

                  {/* Right Stack: Himachal Pradesh + Rajasthan */}
                  <div className="col-span-5 flex flex-col gap-3.5">
                    <button
                      type="button"
                      onClick={() => handleStateExplore('Himachal Pradesh')}
                      className="group relative flex-1 min-h-[140px] rounded-2xl overflow-hidden shadow-md block text-left"
                    >
                      <SmartImage
                        src={STATE_OVERVIEWS['Himachal Pradesh'].image}
                        alt="Himachal Pradesh cedar valley and alpine river"
                        fallbackLabel="Himachal Pradesh"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-black/20" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/25 backdrop-blur-xs text-[10px] font-semibold tracking-wider uppercase text-white">
                        Adventure
                      </span>
                      <span className="absolute bottom-3 left-3.5 text-base font-bold text-white">
                        Himachal
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleStateExplore('Rajasthan')}
                      className="group relative flex-1 min-h-[140px] rounded-2xl overflow-hidden shadow-md block text-left"
                    >
                      <SmartImage
                        src={STATE_OVERVIEWS.Rajasthan.image}
                        alt="Rajasthan Amber Fort sandstone architecture"
                        fallbackLabel="Rajasthan"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-black/20" />
                      <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/25 backdrop-blur-xs text-[10px] font-semibold tracking-wider uppercase text-white">
                        Heritage
                      </span>
                      <span className="absolute bottom-3 left-3.5 text-base font-bold text-white">
                        Rajasthan
                      </span>
                    </button>
                  </div>

                  {/* Bottom Wide Card: Himalayan Scenic Roadtrips */}
                  <div className="col-span-12">
                    <button
                      type="button"
                      onClick={() => scrollToSection('planner')}
                      className="group relative w-full h-36 sm:h-40 rounded-2xl overflow-hidden shadow-md block text-left"
                    >
                      <SmartImage
                        src={HERO_IMAGE}
                        alt="Scenic Himalayan mountain highway from Noida NCR"
                        fallbackLabel="Custom Himalayan & Desert Circuits"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/25 to-black/15" />
                      <span className="absolute top-3 left-4 px-2.5 py-1 rounded-md bg-white/25 backdrop-blur-xs text-[10px] font-semibold tracking-wider uppercase text-white">
                        Custom Routes
                      </span>
                      <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-3">
                        <div>
                          <span className="text-base font-bold text-white block">
                            Noida NCR to Himalayas &amp; Thar
                          </span>
                          <span className="text-xs text-slate-200">
                            Build your own day-by-day itinerary in 2 minutes
                          </span>
                        </div>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-white shrink-0">
                          Customize <ArrowRight className="w-3.5 h-3.5" />
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Domestic State Overviews */}
        <section id="destinations" className="py-16 sm:py-20 bg-slate-50/70">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="max-w-2xl mb-10">
              <p className="text-sm font-medium text-blue-600 mb-1.5">
                Domestic Destinations
              </p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
                Three distinct Indian landscapes, planned from NCR to doorstep
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {STATES.map((st) => {
                const info = STATE_OVERVIEWS[st];
                const ratingInfo = stateRatings[st];
                return (
                  <article
                    key={st}
                    className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="aspect-4/3 bg-slate-100 overflow-hidden">
                        <SmartImage
                          src={info.image}
                          alt={`${info.state} travel landscape`}
                          fallbackLabel={info.state}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-6 space-y-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-xl font-semibold text-slate-900">{info.state}</h3>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-800 tabular-nums">
                            <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                            {ratingInfo.avg} ({ratingInfo.count})
                          </span>
                        </div>
                        <p className="text-xs font-medium text-blue-600">{info.tagline}</p>
                        <p className="text-sm text-slate-600 leading-relaxed">{info.description}</p>
                        <div className="pt-2 border-t border-slate-100 text-xs text-slate-500 space-y-1">
                          <p>
                            <span className="font-medium text-slate-700">Best Season:</span>{' '}
                            {info.bestMonths}
                          </p>
                          <p>
                            <span className="font-medium text-slate-700">Access:</span>{' '}
                            {info.ncrTravelTime}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="px-6 pb-6 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => handleStateExplore(st)}
                        className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
                      >
                        <span>View {st} Packages</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setCustomDraft((prev) => ({
                            ...prev,
                            state: st,
                            name: `Custom ${st} ${prev.days}-Day Journey`,
                            selectedAddonIds: [],
                            dayPlans: generateDefaultCustomDays(st, prev.days),
                          }));
                          scrollToSection('planner');
                        }}
                        className="text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        Customize Route
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Curated Packages Grid */}
        <section id="packages" className="py-16 sm:py-20 bg-white border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-sm font-medium text-blue-600 mb-1.5">
                  Personalized Packages
                </p>
                <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
                  Ready-to-book domestic circuits with full itinerary clarity
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg self-start md:self-auto">
                {(['All States', ...STATES] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveStateTab(tab)}
                    className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      activeStateTab === tab
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visiblePackages.map((pkg) => {
                const stRating = stateRatings[pkg.state];
                return (
                  <article
                    key={pkg.id}
                    className="border border-slate-200 rounded-xl overflow-hidden bg-white flex flex-col justify-between transition-transform duration-200 hover:-translate-y-0.5"
                  >
                    <div>
                      <div className="aspect-4/3 bg-slate-100 overflow-hidden">
                        <SmartImage
                          src={pkg.image}
                          alt={pkg.title}
                          fallbackLabel={pkg.title}
                          className="w-full h-full object-cover"
                        />
                      </div>

                      <div className="p-5 space-y-3">
                        <p className="text-xs text-slate-500">
                          {pkg.state} · {pkg.durationDays}D / {pkg.durationNights}N · {stRating.avg} ★
                        </p>
                        <h3 className="text-lg font-semibold text-slate-900 leading-snug">
                          {pkg.title}
                        </h3>
                        <p className="text-sm text-slate-600 line-clamp-2">{pkg.subtitle}</p>
                        <p className="text-xs text-slate-500 pt-1 border-t border-slate-100">
                          {pkg.routeSummary}
                        </p>
                      </div>
                    </div>

                    <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                      <div>
                        <span className="text-xs text-slate-500 block">Starting from</span>
                        <span className="text-lg font-semibold text-slate-900 tabular-nums">
                          {formatINR(pkg.basePricePerPerson)}
                        </span>
                        <span className="text-xs text-slate-500"> /person</span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setSelectedPkg(pkg)}
                          className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors whitespace-nowrap"
                        >
                          Itinerary
                        </button>
                        <button
                          type="button"
                          onClick={() => setCheckoutTarget({ type: 'package', pkg })}
                          className="px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors whitespace-nowrap"
                        >
                          Book
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Custom Itinerary Planner */}
        <CustomItineraryPlanner
          draft={customDraft}
          onUpdateDraft={setCustomDraft}
          onProceedToBooking={(draft) => setCheckoutTarget({ type: 'custom', draft })}
        />

        {/* Integrated User Reviews for Each State */}
        <StateReviewsSection
          reviews={reviews}
          helpfulVotedIds={helpfulVotedIds}
          onToggleHelpful={handleToggleHelpful}
          onAddReview={(review) => setReviews((prev) => [review, ...prev])}
        />

        {/* Seamless Trip Management Hub */}
        <TripManagerSection
          bookings={bookings}
          onToggleChecklistItem={handleToggleChecklistItem}
          onAddChecklistItem={handleAddChecklistItem}
          onPayRemainingBalance={handlePayRemainingBalance}
          onRescheduleDate={handleRescheduleDate}
          onScrollToPackages={() => scrollToSection('packages')}
        />

        {/* Local Support Base: Noida Sector 76 near Hanuman Mandir */}
        <section id="support" className="py-16 sm:py-20 bg-white border-t border-slate-200">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-6 rounded-xl overflow-hidden bg-slate-100 min-h-[280px]">
                <SmartImage
                  src={NOIDA_DESK_IMAGE}
                  alt="Trippy Junction local travel consultation desk in Noida Sector 76"
                  fallbackLabel="Trippy Junction Noida Sector 76 Desk"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="lg:col-span-6 border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <p className="text-sm font-medium text-blue-600">
                    Local Base &amp; Customer Support
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900">
                    Walk in or call our Noida Sector 76 travel desk
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Prefer planning face-to-face before paying? Visit Trippy Junction near Hanuman Mandir in Sector 76, Noida for custom family quotes, Tempo Traveller group bookings, or last-minute route changes.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 text-sm">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                      <div>
                        <p className="font-semibold text-slate-900">{COMPANY_INFO.addressLine1}</p>
                        <p className="text-xs text-slate-600">{COMPANY_INFO.addressLine2}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone className="w-4 h-4 text-blue-600 shrink-0 mt-1" />
                      <div>
                        <a
                          href={`tel:${COMPANY_INFO.phone}`}
                          className="font-semibold text-slate-900 hover:text-blue-600 tabular-nums"
                        >
                          {COMPANY_INFO.formattedPhone}
                        </a>
                        <p className="text-xs text-slate-600 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          <span>{COMPANY_INFO.hours}</span>
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Quick Callback Request Form */}
                <form
                  onSubmit={handleCallbackSubmit}
                  className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3"
                >
                  <p className="text-xs font-semibold text-slate-800">
                    Request a 15-minute callback from our Sector 76 desk
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      placeholder="Your name"
                      value={callbackName}
                      onChange={(e) => setCallbackName(e.target.value)}
                      className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <input
                      type="tel"
                      placeholder="10-digit mobile"
                      value={callbackPhone}
                      onChange={(e) => setCallbackPhone(e.target.value)}
                      className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-600"
                    />
                    <select
                      value={callbackState}
                      onChange={(e) => setCallbackState(e.target.value as StateSlug)}
                      className="px-3 py-2 text-xs bg-white border border-slate-300 rounded-md"
                    >
                      {STATES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                  {callbackError && (
                    <p className="text-xs text-red-700">{callbackError}</p>
                  )}
                  {callbackSubmitted && (
                    <p className="text-xs font-medium text-blue-700">
                      Callback scheduled! Our Noida Sector 76 advisor will call you shortly from {COMPANY_INFO.phone}.
                    </p>
                  )}
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800 transition-colors"
                    >
                      Request Callback
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="bg-slate-950 text-slate-300 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8 text-sm">
          <div className="md:col-span-2 space-y-2.5">
            <p className="font-display text-xl font-bold text-white">{COMPANY_INFO.name}</p>
            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              Domestic India travel planners specializing in Uttarakhand, Rajasthan, and Himachal Pradesh with personalized itineraries, integrated bookings, and on-ground support.
            </p>
            <p className="text-xs text-slate-400 pt-1">
              {COMPANY_INFO.addressLine1}, {COMPANY_INFO.addressLine2}
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-white uppercase tracking-wider">Explore</p>
            <ul className="space-y-1.5 text-xs text-slate-400">
              <li>
                <a href="#destinations" className="hover:text-white">
                  Domestic Destinations
                </a>
              </li>
              <li>
                <a href="#packages" className="hover:text-white">
                  Curated Packages
                </a>
              </li>
              <li>
                <a href="#planner" className="hover:text-white">
                  Custom Itinerary Planner
                </a>
              </li>
              <li>
                <a href="#reviews" className="hover:text-white">
                  State Reviews
                </a>
              </li>
              <li>
                <a href="#my-trips" className="hover:text-white">
                  My Trips Manager
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-semibold text-white uppercase tracking-wider">Support Desk</p>
            <p className="text-xs text-slate-400">
              Phone:{' '}
              <a href={`tel:${COMPANY_INFO.phone}`} className="text-white hover:underline tabular-nums">
                {COMPANY_INFO.formattedPhone}
              </a>
            </p>
            <p className="text-xs text-slate-400">Email: {COMPANY_INFO.email}</p>
            <p className="text-xs text-slate-400">{COMPANY_INFO.hours}</p>
          </div>
        </div>

        <div className="border-t border-slate-800">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
            <span>© 2026 Trippy Junction. All rights reserved.</span>
            <span>Noida Sector 76 · Near Hanuman Mandir</span>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <PackageModal
        pkg={selectedPkg}
        stateReviews={
          selectedPkg ? reviews.filter((r) => r.state === selectedPkg.state) : []
        }
        onClose={() => setSelectedPkg(null)}
        onBookPackage={(pkg) => {
          setSelectedPkg(null);
          setCheckoutTarget({ type: 'package', pkg });
        }}
        onCustomizePackage={handleCustomizeFromPackage}
      />

      <BookingCheckoutModal
        key={
          checkoutTarget
            ? checkoutTarget.type === 'package'
              ? checkoutTarget.pkg.id
              : `${checkoutTarget.draft.id}-${checkoutTarget.draft.totalPrice}`
            : 'empty'
        }
        target={checkoutTarget}
        onClose={() => setCheckoutTarget(null)}
        onConfirmBooking={handleConfirmBooking}
        onGoToMyTrips={() => scrollToSection('my-trips')}
      />
    </div>
  );
}
