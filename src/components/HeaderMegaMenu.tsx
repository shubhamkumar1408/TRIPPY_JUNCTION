import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Bike,
  Briefcase,
  Calendar,
  ChevronDown,
  Compass,
  Heart,
  MapPin,
  Menu,
  Mountain,
  Phone,
  Search,
  Star,
  Users,
  X,
} from 'lucide-react';
import {
  COMPANY_INFO,
  HERO_IMAGE,
  NOIDA_DESK_IMAGE,
  STATE_OVERVIEWS,
} from '../data/travelData';
import { DestinationPageKey } from '../data/destinationPages';
import { StateReview, StateSlug, StayTier, TravelPackage, TripPace } from '../types';
import { formatINR } from '../utils/format';
import { BrandLogo } from './BrandLogo';
import { SmartImage } from './SmartImage';

type MenuKey = 'group' | 'customized' | 'winter' | 'reviews' | 'more' | 'search' | null;
type GroupCategoryKey = 'backpacking' | 'roadtrips' | 'treks' | 'weekend';

interface HeaderMegaMenuProps {
  packages: TravelPackage[];
  reviews: StateReview[];
  bookingsCount: number;
  onOpenDestinationPage: (key: DestinationPageKey) => void;
  onGoHome: () => void;
  onOpenPackage: (pkg: TravelPackage) => void;
  onOpenPlannerWithPreset: (state: StateSlug, pace?: TripPace, stayTier?: StayTier) => void;
  onScrollToSection: (sectionId: string) => void;
}

const GROUP_CATEGORIES: {
  key: GroupCategoryKey;
  title: string;
  subtitle: string;
  icon: typeof Briefcase;
  tiles: { label: string; destKey: DestinationPageKey; image: string }[];
  trending: { title: string; subtitle: string; pkgId: string }[];
}[] = [
  {
    key: 'backpacking',
    title: 'Backpacking Trips',
    subtitle: 'Uttarakhand, Himachal & Rajasthan',
    icon: Briefcase,
    tiles: [
      {
        label: 'Himachal',
        destKey: 'himachal',
        image: STATE_OVERVIEWS['Himachal Pradesh'].image,
      },
      {
        label: 'Uttarakhand',
        destKey: 'uttarakhand',
        image: STATE_OVERVIEWS.Uttarakhand.image,
      },
      {
        label: 'Spiti Valley',
        destKey: 'spiti',
        image: HERO_IMAGE,
      },
      {
        label: 'Rajasthan',
        destKey: 'rajasthan',
        image: STATE_OVERVIEWS.Rajasthan.image,
      },
      {
        label: 'Rishikesh',
        destKey: 'rishikesh',
        image: STATE_OVERVIEWS.Uttarakhand.image,
      },
      {
        label: 'Jaisalmer',
        destKey: 'jaisalmer',
        image: STATE_OVERVIEWS.Rajasthan.image,
      },
      {
        label: 'Bir Billing',
        destKey: 'bir',
        image: STATE_OVERVIEWS['Himachal Pradesh'].image,
      },
      {
        label: 'Jim Corbett',
        destKey: 'corbett',
        image: HERO_IMAGE,
      },
    ],
    trending: [
      {
        title: 'Auli & Chopta Winter Trail',
        subtitle: '6 Days Garhwal Snow Circuit',
        pkgId: 'pkg-uk-auli-chopta',
      },
      {
        title: 'Spiti High-Altitude Loop',
        subtitle: '8 Days Kinnaur to Kaza SUV',
        pkgId: 'pkg-hp-spiti-circuit',
      },
      {
        title: 'Jodhpur & Jaisalmer Dunes',
        subtitle: '5 Days Thar Heritage Camp',
        pkgId: 'pkg-rj-jodhpur-jaisalmer',
      },
      {
        title: 'Bir Billing & McLeodganj',
        subtitle: '5 Days Dhauladhar Retreat',
        pkgId: 'pkg-hp-dharamshala-bir',
      },
    ],
  },
  {
    key: 'roadtrips',
    title: 'SUV & Bike Road Trips',
    subtitle: 'Noida Sector 76 Departures',
    icon: Bike,
    tiles: [
      {
        label: 'Spiti 4x4 Circuit',
        destKey: 'spiti',
        image: HERO_IMAGE,
      },
      {
        label: 'Thar Desert Drive',
        destKey: 'jaisalmer',
        image: STATE_OVERVIEWS.Rajasthan.image,
      },
      {
        label: 'Himachal Valley',
        destKey: 'himachal',
        image: STATE_OVERVIEWS['Himachal Pradesh'].image,
      },
      {
        label: 'Mussoorie Drive',
        destKey: 'rishikesh',
        image: STATE_OVERVIEWS.Uttarakhand.image,
      },
    ],
    trending: [
      {
        title: 'Winter Spiti Road Trip',
        subtitle: '8 Days Acclimatized SUV Route',
        pkgId: 'pkg-hp-spiti-circuit',
      },
      {
        title: 'Ranthambore & Jaipur Loop',
        subtitle: '4 Days Expressway Weekend',
        pkgId: 'pkg-rj-ranthambore-jaipur',
      },
    ],
  },
  {
    key: 'treks',
    title: 'Himalayan Treks',
    subtitle: 'Uttarakhand & Himachal Ridges',
    icon: Mountain,
    tiles: [
      {
        label: 'Uttarakhand Treks',
        destKey: 'uttarakhand',
        image: HERO_IMAGE,
      },
      {
        label: 'Himachal Ridges',
        destKey: 'himachal',
        image: STATE_OVERVIEWS['Himachal Pradesh'].image,
      },
      {
        label: 'Bir Billing',
        destKey: 'bir',
        image: STATE_OVERVIEWS['Himachal Pradesh'].image,
      },
      {
        label: 'Rishikesh & Landour',
        destKey: 'rishikesh',
        image: STATE_OVERVIEWS.Uttarakhand.image,
      },
    ],
    trending: [
      {
        title: 'Tungnath & Chandrashila',
        subtitle: 'Guided Summit Sunrise Trek',
        pkgId: 'pkg-uk-auli-chopta',
      },
      {
        title: 'Dharamshala & Bir Ridges',
        subtitle: 'Pine Trails + Paragliding',
        pkgId: 'pkg-hp-dharamshala-bir',
      },
    ],
  },
  {
    key: 'weekend',
    title: 'Family & Weekend Trips',
    subtitle: '3 to 5 Days from Delhi NCR',
    icon: Users,
    tiles: [
      {
        label: 'Nainital & Corbett',
        destKey: 'corbett',
        image: STATE_OVERVIEWS.Uttarakhand.image,
      },
      {
        label: 'Jaipur & Udaipur',
        destKey: 'rajasthan',
        image: STATE_OVERVIEWS.Rajasthan.image,
      },
      {
        label: 'Jaisalmer Dunes',
        destKey: 'jaisalmer',
        image: STATE_OVERVIEWS.Rajasthan.image,
      },
      {
        label: 'Shimla & Manali',
        destKey: 'himachal',
        image: STATE_OVERVIEWS['Himachal Pradesh'].image,
      },
    ],
    trending: [
      {
        title: 'Kumaon Lakes & Tiger Safari',
        subtitle: '5 Days Family Comfort Package',
        pkgId: 'pkg-uk-nainital-corbett',
      },
      {
        title: 'Rishikesh & Mussoorie',
        subtitle: '5 Days Noida Sector 76 Pickup',
        pkgId: 'pkg-uk-rishikesh-mussoorie',
      },
    ],
  },
];

export function HeaderMegaMenu({
  packages,
  reviews,
  bookingsCount,
  onOpenDestinationPage,
  onGoHome,
  onOpenPackage,
  onOpenPlannerWithPreset,
  onScrollToSection,
}: HeaderMegaMenuProps) {
  const [activeMenu, setActiveMenu] = useState<MenuKey>(null);
  const [activeGroupCat, setActiveGroupCat] = useState<GroupCategoryKey>('backpacking');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setActiveMenu(null);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setActiveMenu(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const cancelScheduledClose = () => {
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = () => {
    cancelScheduledClose();
    closeTimerRef.current = window.setTimeout(() => {
      setActiveMenu(null);
    }, 160);
  };

  const openMenu = (key: MenuKey) => {
    cancelScheduledClose();
    setActiveMenu(key);
  };

  const toggleMenuOnClick = (key: MenuKey) => {
    cancelScheduledClose();
    setActiveMenu((prev) => (prev === key ? null : key));
  };

  const handleFindAndOpenPkg = (pkgId?: string) => {
    setActiveMenu(null);
    if (pkgId) {
      const found = packages.find((p) => p.id === pkgId);
      if (found) {
        onOpenPackage(found);
        return;
      }
    }
    onOpenDestinationPage('all');
  };

  const currentGroupCategory =
    GROUP_CATEGORIES.find((c) => c.key === activeGroupCat) ?? GROUP_CATEGORIES[0];

  const searchMatches = searchQuery.trim()
    ? packages.filter(
        (p) =>
          p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.state.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.routeSummary.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : packages.slice(0, 4);

  const states: StateSlug[] = ['Uttarakhand', 'Rajasthan', 'Himachal Pradesh'];

  return (
    <div
      ref={wrapperRef}
      onMouseLeave={scheduleClose}
      onMouseEnter={cancelScheduledClose}
      className="sticky top-0 z-40"
    >
      <header className="bg-white/95 backdrop-blur-xs border-b border-slate-200/80 relative z-40">
        <div className="h-[3px] w-full bg-gradient-to-r from-[#E53935] via-[#F59E0B] via-[#0EA5E9] to-[#16A34A]" />
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 h-16 flex items-center justify-between gap-6">
          {/* Zone 1: Rearranged Horizontal Brand Logo */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              setActiveMenu(null);
              onGoHome();
            }}
            className="whitespace-nowrap shrink-0"
          >
            <BrandLogo variant="horizontal" />
          </a>

          {/* Zone 2: Interactive Mega-Menu Navigation Items */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-700 h-full">
            <button
              type="button"
              onMouseEnter={() => openMenu('group')}
              onClick={() => toggleMenuOnClick('group')}
              aria-expanded={activeMenu === 'group'}
              className={`h-full inline-flex items-center gap-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeMenu === 'group'
                  ? 'border-sky-600 text-sky-600'
                  : 'border-transparent hover:text-sky-600'
              }`}
            >
              <span>Group Trips</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  activeMenu === 'group' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onMouseEnter={() => openMenu('customized')}
              onClick={() => toggleMenuOnClick('customized')}
              aria-expanded={activeMenu === 'customized'}
              className={`h-full inline-flex items-center gap-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeMenu === 'customized'
                  ? 'border-sky-600 text-sky-600'
                  : 'border-transparent hover:text-sky-600'
              }`}
            >
              <span>Customized</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  activeMenu === 'customized' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onMouseEnter={() => openMenu('winter')}
              onClick={() => toggleMenuOnClick('winter')}
              aria-expanded={activeMenu === 'winter'}
              className={`px-3.5 py-1.5 rounded-full border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeMenu === 'winter'
                  ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                  : 'border-emerald-500 text-emerald-700 hover:bg-emerald-50'
              }`}
            >
              Winter &amp; New Year
            </button>

            <button
              type="button"
              onMouseEnter={() => openMenu('reviews')}
              onClick={() => toggleMenuOnClick('reviews')}
              aria-expanded={activeMenu === 'reviews'}
              className={`h-full inline-flex items-center gap-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeMenu === 'reviews'
                  ? 'border-sky-600 text-sky-600'
                  : 'border-transparent hover:text-sky-600'
              }`}
            >
              <span>State Reviews</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  activeMenu === 'reviews' ? 'rotate-180' : ''
                }`}
              />
            </button>

            <button
              type="button"
              onMouseEnter={() => openMenu('more')}
              onClick={() => toggleMenuOnClick('more')}
              aria-expanded={activeMenu === 'more'}
              className={`h-full inline-flex items-center gap-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                activeMenu === 'more'
                  ? 'border-sky-600 text-sky-600'
                  : 'border-transparent hover:text-sky-600'
              }`}
            >
              <span>More</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform duration-150 ${
                  activeMenu === 'more' ? 'rotate-180' : ''
                }`}
              />
            </button>
          </nav>

          {/* Zone 3: Call Us + Search + My Trips */}
          <div className="flex items-center gap-2.5 shrink-0">
            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="hidden sm:inline-flex items-center gap-2.5 pr-1 text-left hover:opacity-80 transition-opacity whitespace-nowrap shrink-0"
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
              onClick={() => toggleMenuOnClick('search')}
              aria-label="Search destinations and packages"
              className={`hidden sm:inline-flex w-9 h-9 rounded-full items-center justify-center transition-colors shrink-0 ${
                activeMenu === 'search'
                  ? 'bg-[#131736] text-white'
                  : 'bg-[#0284C7] text-white hover:bg-[#0369A1]'
              }`}
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveMenu(null);
                onScrollToSection('my-trips');
              }}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#131736] rounded-full hover:bg-[#1E2554] transition-colors whitespace-nowrap shrink-0"
            >
              <span>My Trips ({bookingsCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle mobile navigation"
              className="lg:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { label: 'Himachal', key: 'himachal' as DestinationPageKey },
                  { label: 'Uttarakhand', key: 'uttarakhand' as DestinationPageKey },
                  { label: 'Rajasthan', key: 'rajasthan' as DestinationPageKey },
                ] as const
              ).map((item) => (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onOpenDestinationPage(item.key);
                  }}
                  className="px-2.5 py-2 text-xs font-semibold text-slate-800 bg-slate-100 rounded-lg text-center"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <div className="space-y-1">
              {[
                { label: 'Curated Packages', id: 'packages' },
                { label: 'Custom Trip Planner', id: 'planner' },
                { label: 'State Reviews', id: 'reviews' },
                { label: `My Trips (${bookingsCount})`, id: 'my-trips' },
                { label: 'Noida Sector 76 Support', id: 'support' },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    onScrollToSection(item.id);
                  }}
                  className="block w-full text-left py-2 text-sm font-medium text-slate-700 hover:text-sky-600"
                >
                  {item.label}
                </button>
              ))}
            </div>
            <a
              href={`tel:${COMPANY_INFO.phone}`}
              className="block w-full text-center py-2.5 text-xs font-semibold text-white bg-sky-600 rounded-lg tabular-nums"
            >
              Call Desk: {COMPANY_INFO.formattedPhone}
            </a>
          </div>
        )}
      </header>

      {/* Full-Width Interactive Mega-Menu Panel directly below header */}
      {activeMenu && (
        <div className="hidden lg:block absolute left-0 right-0 top-full bg-white border-b border-slate-200 shadow-2xl z-30">
          <div className="w-full px-6 lg:px-10 xl:px-14 py-7">
            {/* 1. GROUP TRIPS MEGA MENU (matching reference screenshot layout) */}
            {activeMenu === 'group' && (
              <div className="grid grid-cols-12 gap-7">
                {/* Col 1: Category Switcher */}
                <div className="col-span-3 border-r border-slate-100 pr-5">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-3">
                    Category
                  </p>
                  <div className="space-y-1.5">
                    {GROUP_CATEGORIES.map((cat) => {
                      const Icon = cat.icon;
                      const isActive = activeGroupCat === cat.key;
                      return (
                        <button
                          key={cat.key}
                          type="button"
                          onMouseEnter={() => setActiveGroupCat(cat.key)}
                          onClick={() => setActiveGroupCat(cat.key)}
                          className={`w-full text-left p-3 rounded-xl flex items-start gap-3 transition-colors ${
                            isActive
                              ? 'bg-sky-50/90 text-slate-900'
                              : 'hover:bg-slate-50 text-slate-700'
                          }`}
                        >
                          <span
                            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${
                              isActive
                                ? 'bg-white border-sky-200 text-sky-600'
                                : 'bg-white border-slate-200 text-slate-600'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-slate-900">
                              {cat.title}
                            </span>
                            <span className="block text-xs text-slate-500 mt-0.5">
                              {cat.subtitle}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Col 2: Visual Destination Grid */}
                <div className="col-span-4 border-r border-slate-100 pr-5">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-3">
                    {currentGroupCategory.title} Destinations
                  </p>
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-2">
                    India Domestic
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {currentGroupCategory.tiles.map((tile, idx) => (
                      <button
                        key={`${tile.label}-${idx}`}
                        type="button"
                        onClick={() => {
                          setActiveMenu(null);
                          onOpenDestinationPage(tile.destKey);
                        }}
                        className="group relative h-16 rounded-lg overflow-hidden text-left shadow-xs"
                      >
                        <SmartImage
                          src={tile.image}
                          alt={tile.label}
                          fallbackLabel={tile.label}
                          className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                        <span className="absolute bottom-1.5 left-2 right-1 text-[11px] font-semibold text-white truncate">
                          {tile.label}
                        </span>
                      </button>
                    ))}
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-xs text-slate-500">
                      Departures from Noida Sector 76 &amp; Delhi NCR
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMenu(null);
                        onOpenDestinationPage('all');
                      }}
                      className="text-xs font-semibold text-sky-600 hover:underline whitespace-nowrap"
                    >
                      All Destinations
                    </button>
                  </div>
                </div>

                {/* Col 3: Trending Destinations */}
                <div className="col-span-2 border-r border-slate-100 pr-5">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-3">
                    Trending Routes
                  </p>
                  <div className="space-y-3.5">
                    {currentGroupCategory.trending.map((item) => (
                      <button
                        key={item.title}
                        type="button"
                        onClick={() => handleFindAndOpenPkg(item.pkgId)}
                        className="w-full text-left group"
                      >
                        <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-600 transition-colors">
                          {item.title}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">{item.subtitle}</p>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Col 4: Best Sellers + Bottom Promo Card */}
                <div className="col-span-3 flex flex-col justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-3">
                      Best Sellers
                    </p>
                    <div className="space-y-3">
                      {packages.slice(0, 3).map((pkg) => (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => {
                            setActiveMenu(null);
                            onOpenPackage(pkg);
                          }}
                          className="w-full text-left group flex items-start justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-600 truncate">
                              {pkg.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {pkg.state} · Starting {formatINR(pkg.basePricePerPerson)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="relative rounded-xl overflow-hidden h-32">
                    <SmartImage
                      src={HERO_IMAGE}
                      alt="Upcoming Group Trips"
                      fallbackLabel="Upcoming Trips"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-transparent" />
                    <div className="absolute inset-0 p-4 flex flex-col justify-end">
                      <p className="text-sm font-bold text-white">Upcoming NCR Departures</p>
                      <p className="text-xs text-slate-200 mb-2">Every Friday · Noida &amp; Delhi</p>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMenu(null);
                          onOpenDestinationPage('all');
                        }}
                        className="self-start px-3.5 py-1.5 text-xs font-semibold text-white bg-sky-600 rounded-full hover:bg-sky-700 transition-colors"
                      >
                        View All Trips
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. CUSTOMIZED PLANNER MEGA MENU */}
            {activeMenu === 'customized' && (
              <div className="grid grid-cols-12 gap-7">
                <div className="col-span-3 border-r border-slate-100 pr-5 space-y-2">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-3">
                    Personalize By Pace
                  </p>
                  {(
                    [
                      {
                        label: 'Relaxed Family & Couples',
                        desc: 'Unhurried stays, boutique resorts & late mornings',
                        pace: 'Relaxed' as TripPace,
                        tier: '4-Star Heritage & Resort' as StayTier,
                        icon: Heart,
                      },
                      {
                        label: 'Balanced Sightseeing',
                        desc: 'Must-see landmarks + hidden local cafés',
                        pace: 'Balanced' as TripPace,
                        tier: '4-Star Heritage & Resort' as StayTier,
                        icon: Compass,
                      },
                      {
                        label: 'Adventure & High Passes',
                        desc: 'Rafting, safaris, treks & Spiti routes',
                        pace: 'Adventure' as TripPace,
                        tier: 'Boutique Homestay' as StayTier,
                        icon: Mountain,
                      },
                    ] as const
                  ).map((item) => {
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => {
                          setActiveMenu(null);
                          onOpenPlannerWithPreset('Uttarakhand', item.pace, item.tier);
                        }}
                        className="w-full text-left p-3 rounded-xl hover:bg-sky-50/70 flex items-start gap-3 transition-colors"
                      >
                        <span className="w-9 h-9 rounded-lg border border-slate-200 bg-white text-sky-600 flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div>
                          <span className="block text-sm font-semibold text-slate-900">
                            {item.label}
                          </span>
                          <span className="block text-xs text-slate-500 mt-0.5">{item.desc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="col-span-6 border-r border-slate-100 pr-5">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-3">
                    Launch Custom Itinerary Builder By State
                  </p>
                  <div className="grid grid-cols-3 gap-4">
                    {states.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => {
                          setActiveMenu(null);
                          onOpenPlannerWithPreset(st);
                        }}
                        className="group border border-slate-200 rounded-xl overflow-hidden text-left hover:border-sky-400 transition-colors"
                      >
                        <div className="h-28 overflow-hidden bg-slate-100">
                          <SmartImage
                            src={STATE_OVERVIEWS[st].image}
                            alt={st}
                            fallbackLabel={st}
                            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
                          />
                        </div>
                        <div className="p-3">
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-600">
                            {st}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {STATE_OVERVIEWS[st].popularActivities.length} add-on experiences
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-span-3 flex flex-col justify-between bg-slate-50 rounded-xl p-5 border border-slate-200">
                  <div className="space-y-2">
                    <p className="text-xs font-semibold text-sky-600 uppercase tracking-wider">
                      Live Pricing &amp; Booking
                    </p>
                    <h4 className="text-base font-semibold text-slate-900">
                      Build &amp; edit every day yourself
                    </h4>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      Pick your hotel tier, Innova or Volvo transport from Noida Sector 76, and pay just 25% deposit online.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu(null);
                      onScrollToSection('planner');
                    }}
                    className="w-full py-2.5 px-4 text-xs font-semibold text-white bg-sky-600 rounded-full hover:bg-sky-700 transition-colors"
                  >
                    Open Itinerary Planner
                  </button>
                </div>
              </div>
            )}

            {/* 3. WINTER & NEW YEAR SPECIALS MEGA MENU */}
            {activeMenu === 'winter' && (
              <div className="grid grid-cols-12 gap-7">
                <div className="col-span-4 space-y-2 border-r border-slate-100 pr-5">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-emerald-700 mb-2">
                    Peak Winter &amp; New Year Picks
                  </p>
                  <h4 className="text-lg font-semibold text-slate-900">
                    Snow peaks in Himachal &amp; Uttarakhand or sunny desert camps in Rajasthan
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    All winter batches include heated stay options, experienced mountain drivers, and flexible 25% advance locking.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu(null);
                      onScrollToSection('packages');
                    }}
                    className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 hover:underline"
                  >
                    <span>Browse All Seasonal Trips</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="col-span-8 grid grid-cols-3 gap-4">
                  {[
                    packages.find((p) => p.id === 'pkg-uk-auli-chopta'),
                    packages.find((p) => p.id === 'pkg-rj-jodhpur-jaisalmer'),
                    packages.find((p) => p.id === 'pkg-hp-shimla-manali'),
                  ]
                    .filter((p): p is TravelPackage => Boolean(p))
                    .map((pkg) => (
                      <button
                        key={pkg.id}
                        type="button"
                        onClick={() => {
                          setActiveMenu(null);
                          onOpenPackage(pkg);
                        }}
                        className="group border border-slate-200 rounded-xl overflow-hidden text-left hover:border-sky-400 transition-colors"
                      >
                        <div className="h-28 overflow-hidden bg-slate-100">
                          <SmartImage
                            src={pkg.image}
                            alt={pkg.title}
                            fallbackLabel={pkg.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                        </div>
                        <div className="p-3.5 space-y-1">
                          <p className="text-xs text-slate-500">
                            {pkg.state} · {pkg.durationDays}D/{pkg.durationNights}N
                          </p>
                          <p className="text-sm font-semibold text-slate-900 group-hover:text-sky-600 line-clamp-1">
                            {pkg.title}
                          </p>
                          <p className="text-xs font-semibold text-sky-600 tabular-nums">
                            {formatINR(pkg.basePricePerPerson)} / person
                          </p>
                        </div>
                      </button>
                    ))}
                </div>
              </div>
            )}

            {/* 4. STATE REVIEWS MEGA MENU */}
            {activeMenu === 'reviews' && (
              <div className="grid grid-cols-12 gap-7">
                <div className="col-span-5 border-r border-slate-100 pr-5">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-3">
                    Verified Ratings By State
                  </p>
                  <div className="space-y-2.5">
                    {states.map((st) => {
                      const list = reviews.filter((r) => r.state === st);
                      const avg =
                        list.length > 0
                          ? (list.reduce((s, r) => s + r.rating, 0) / list.length).toFixed(1)
                          : '5.0';
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => {
                            setActiveMenu(null);
                            onScrollToSection('reviews');
                          }}
                          className="w-full p-3.5 rounded-xl border border-slate-200 hover:border-sky-400 flex items-center justify-between text-left transition-colors"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900">{st}</p>
                            <p className="text-xs text-slate-500 tabular-nums">
                              {list.length} verified reviews
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 text-sm font-bold text-slate-900 tabular-nums">
                            <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                            {avg}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="col-span-7 grid grid-cols-2 gap-4">
                  {reviews.slice(0, 2).map((rev) => (
                    <div
                      key={rev.id}
                      className="border border-slate-200 rounded-xl p-4 flex flex-col justify-between bg-slate-50/70"
                    >
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-sky-600">
                          {rev.state} · {rev.rating}.0 ★
                        </p>
                        <p className="text-sm font-semibold text-slate-900 line-clamp-1">
                          {rev.title}
                        </p>
                        <p className="text-xs text-slate-600 line-clamp-3">{rev.comment}</p>
                      </div>
                      <p className="text-xs font-medium text-slate-800 mt-3 pt-2 border-t border-slate-200">
                        {rev.reviewerName} · {rev.reviewerCity}
                      </p>
                    </div>
                  ))}
                  <div className="col-span-2 flex items-center justify-between pt-1">
                    <span className="text-xs text-slate-500">
                      Traveled with Trippy Junction recently?
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMenu(null);
                        onScrollToSection('reviews');
                      }}
                      className="text-xs font-semibold text-sky-600 hover:underline"
                    >
                      Read All &amp; Write a Review
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 5. MORE / NOIDA SUPPORT & TRIP MANAGEMENT MEGA MENU */}
            {activeMenu === 'more' && (
              <div className="grid grid-cols-12 gap-7 items-center">
                <div className="col-span-4 border-r border-slate-100 pr-5 space-y-2.5">
                  <p className="text-[11px] font-semibold tracking-wider uppercase text-slate-400 mb-2">
                    Trip Tools &amp; Support
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu(null);
                      onScrollToSection('my-trips');
                    }}
                    className="w-full text-left p-3 rounded-xl hover:bg-sky-50/70 transition-colors"
                  >
                    <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-sky-600" />
                      <span>My Trips Manager ({bookingsCount})</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Pay pending balance, print vouchers &amp; edit checklists
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setActiveMenu(null);
                      onScrollToSection('support');
                    }}
                    className="w-full text-left p-3 rounded-xl hover:bg-sky-50/70 transition-colors"
                  >
                    <p className="text-sm font-semibold text-slate-900 flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-sky-600" />
                      <span>Noida Sector 76 Walk-In Desk</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Near Hanuman Mandir · {COMPANY_INFO.hours}
                    </p>
                  </button>
                </div>

                <div className="col-span-4 space-y-2">
                  <p className="text-xs font-semibold text-sky-600 uppercase tracking-wider">
                    Direct Customer Desk
                  </p>
                  <h4 className="text-lg font-semibold text-slate-900">
                    {COMPANY_INFO.addressLine1}
                  </h4>
                  <p className="text-xs text-slate-600">{COMPANY_INFO.addressLine2}</p>
                  <a
                    href={`tel:${COMPANY_INFO.phone}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-slate-900 hover:text-sky-600 pt-1 tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-sky-600" />
                    <span>{COMPANY_INFO.formattedPhone}</span>
                  </a>
                </div>

                <div className="col-span-4 h-36 rounded-xl overflow-hidden bg-slate-100">
                  <SmartImage
                    src={NOIDA_DESK_IMAGE}
                    alt="Trippy Junction Noida Sector 76 Desk"
                    fallbackLabel="Noida Sector 76 Desk"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            )}

            {/* 6. QUICK SEARCH DROPDOWN */}
            {activeMenu === 'search' && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <Search className="w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    autoFocus
                    placeholder="Search Uttarakhand, Rajasthan, Himachal, Rishikesh, Jaipur, Spiti..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="flex-1 text-sm py-2 px-3 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                  {searchMatches.map((pkg) => (
                    <button
                      key={pkg.id}
                      type="button"
                      onClick={() => {
                        setActiveMenu(null);
                        onOpenPackage(pkg);
                      }}
                      className="text-left p-3 border border-slate-200 rounded-xl hover:border-sky-400 transition-colors"
                    >
                      <p className="text-xs text-sky-600 font-medium">{pkg.state}</p>
                      <p className="text-sm font-semibold text-slate-900 line-clamp-1 mt-0.5">
                        {pkg.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        {pkg.durationDays}D/{pkg.durationNights}N · {formatINR(pkg.basePricePerPerson)}
                      </p>
                    </button>
                  ))}
                  {searchMatches.length === 0 && (
                    <p className="text-xs text-slate-500 col-span-4 py-2">
                      No matching curated circuit—open the Custom Itinerary Planner to build this route.
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
