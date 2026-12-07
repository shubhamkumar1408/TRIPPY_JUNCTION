import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  ChevronRight,
  MapPin,
  Phone,
  SlidersHorizontal,
  Star,
} from 'lucide-react';
import {
  DESTINATION_PROFILES,
  DESTINATION_SWITCHER_ORDER,
  DestinationPageKey,
} from '../data/destinationPages';
import { COMPANY_INFO, HERO_IMAGE } from '../data/travelData';
import { StateReview, StateSlug, TravelPackage } from '../types';
import { formatINR } from '../utils/format';
import { SmartImage } from './SmartImage';

interface DestinationPageViewProps {
  destinationKey: DestinationPageKey;
  packages: TravelPackage[];
  reviews: StateReview[];
  onSwitchDestination: (key: DestinationPageKey) => void;
  onBackHome: () => void;
  onOpenPackage: (pkg: TravelPackage) => void;
  onBookPackage: (pkg: TravelPackage) => void;
  onCustomizeState: (state: StateSlug) => void;
  onOpenReviews: () => void;
}

const MONTH_FILTERS = ['All', 'Dec', 'Jan', 'Feb', 'Mar', 'Apr - Jun'] as const;
type MonthFilter = (typeof MONTH_FILTERS)[number];

export function DestinationPageView({
  destinationKey,
  packages,
  reviews,
  onSwitchDestination,
  onBackHome,
  onOpenPackage,
  onBookPackage,
  onCustomizeState,
  onOpenReviews,
}: DestinationPageViewProps) {
  const [readMore, setReadMore] = useState(false);
  const [showCalendarPanel, setShowCalendarPanel] = useState(false);
  const [monthFilter, setMonthFilter] = useState<MonthFilter>('All');

  const profile = DESTINATION_PROFILES[destinationKey];

  const matchingPackages = useMemo(() => {
    let base =
      profile.stateFilter === 'All'
        ? packages
        : packages.filter((p) => p.state === profile.stateFilter);

    if (profile.packageTagKeyword && base.length > 1) {
      const prioritized = base.filter((p) =>
        `${p.title} ${p.routeSummary}`.toLowerCase().includes(profile.packageTagKeyword!.toLowerCase())
      );
      const others = base.filter(
        (p) =>
          !`${p.title} ${p.routeSummary}`.toLowerCase().includes(profile.packageTagKeyword!.toLowerCase())
      );
      base = [...prioritized, ...others];
    }

    if (monthFilter === 'All') return base;
    if (monthFilter === 'Dec') {
      return base.filter((p) => p.bestSeason.includes('Dec') || p.bestSeason.includes('All Year') || p.bestSeason.includes('Oct'));
    }
    if (monthFilter === 'Jan' || monthFilter === 'Feb') {
      return base.filter((p) => p.bestSeason.includes('Feb') || p.bestSeason.includes('All Year') || p.bestSeason.includes('Oct') || p.bestSeason.includes('Dec'));
    }
    if (monthFilter === 'Mar') {
      return base.filter((p) => p.bestSeason.includes('Mar') || p.bestSeason.includes('Feb') || p.bestSeason.includes('All Year') || p.bestSeason.includes('Oct'));
    }
    return base.filter((p) => p.bestSeason.includes('Jun') || p.bestSeason.includes('May') || p.bestSeason.includes('All Year'));
  }, [packages, profile, monthFilter]);

  const matchingReviews = useMemo(() => {
    if (profile.stateFilter === 'All') return reviews;
    return reviews.filter((r) => r.state === profile.stateFilter);
  }, [reviews, profile.stateFilter]);

  const avgRating = useMemo(() => {
    if (matchingReviews.length === 0) return '4.9';
    return (
      matchingReviews.reduce((sum, r) => sum + r.rating, 0) / matchingReviews.length
    ).toFixed(1);
  }, [matchingReviews]);

  const filteredBatches = useMemo(() => {
    if (monthFilter === 'All') return profile.upcomingBatches;
    return profile.upcomingBatches.filter((b) => b.monthTag === monthFilter);
  }, [profile.upcomingBatches, monthFilter]);

  return (
    <div className="bg-white min-h-screen">
      {/* Top Breadcrumb + Editorial Split Intro matching reference screenshot */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-6 pb-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <nav
            aria-label="Destination Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500"
          >
            <button
              type="button"
              onClick={onBackHome}
              className="hover:text-sky-600 font-medium transition-colors"
            >
              Home
            </button>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span>{profile.breadcrumbCategory}</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span>India</span>
            <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            <span className="text-slate-900 font-semibold">{profile.breadcrumbName}</span>
          </nav>

          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-sky-600 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Home</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 space-y-5">
            <h1 className="text-3xl sm:text-4xl lg:text-[2.65rem] font-bold tracking-tight text-slate-900 leading-[1.12] text-balance">
              {profile.pageTitle}
            </h1>

            <div className="space-y-3">
              <h2 className="text-sm font-bold text-slate-900">{profile.subHeadline}</h2>
              {profile.introParagraphs.map((para, idx) => (
                <p key={idx} className="text-sm text-slate-600 leading-relaxed">
                  {para}
                </p>
              ))}

              {readMore && (
                <div className="space-y-2.5 pt-1">
                  {profile.expandedDetails.map((para, idx) => (
                    <p key={idx} className="text-sm text-slate-600 leading-relaxed">
                      {para}
                    </p>
                  ))}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100 text-xs">
                    <div>
                      <span className="text-slate-400 block">Best Months</span>
                      <span className="font-semibold text-slate-800">{profile.bestMonths}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Pickup Base</span>
                      <span className="font-semibold text-slate-800">{profile.pickupBase}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Terrain</span>
                      <span className="font-semibold text-slate-800">
                        {profile.altitudeOrClimate}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setReadMore((v) => !v)}
                  className="text-xs font-semibold text-sky-600 hover:underline"
                >
                  {readMore ? 'Show Less' : 'Read More!'}
                </button>
              </div>
            </div>

            {/* Interactive Calendar Button + Quick Facts matching bottom-left of screenshot */}
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <button
                type="button"
                onClick={() => setShowCalendarPanel((v) => !v)}
                className="group flex flex-col items-center gap-1.5 text-center"
              >
                <span
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-colors ${
                    showCalendarPanel
                      ? 'bg-sky-600 border-sky-600 text-white'
                      : 'bg-sky-50/70 border-sky-200 text-sky-600 group-hover:bg-sky-100'
                  }`}
                >
                  <Calendar className="w-6 h-6" />
                </span>
                <span className="text-xs font-semibold text-slate-800 group-hover:text-sky-600">
                  Calendar
                </span>
              </button>

              <div className="h-10 w-px bg-slate-200 hidden sm:block" />

              <div className="text-xs space-y-1">
                <p className="font-semibold text-slate-900">
                  {avgRating} ★ Verified State Rating ({matchingReviews.length} reviews)
                </p>
                <p className="text-slate-500">
                  Noida Sector 76 Desk ·{' '}
                  <a
                    href={`tel:${COMPANY_INFO.phone}`}
                    className="font-semibold text-sky-600 hover:underline tabular-nums"
                  >
                    {COMPANY_INFO.formattedPhone}
                  </a>
                </p>
              </div>
            </div>

            {/* Expandable Batch Departures Calendar Panel */}
            {showCalendarPanel && (
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                    Upcoming Batch Dates — {profile.breadcrumbName}
                  </p>
                  <span className="text-xs text-slate-500 tabular-nums">
                    {filteredBatches.length} departures
                  </span>
                </div>
                <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-lg">
                  {filteredBatches.map((batch) => (
                    <div
                      key={`${batch.dateRange}-${batch.route}`}
                      className="px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-slate-900">{batch.dateRange}</p>
                        <p className="text-slate-500">{batch.route}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-slate-600 tabular-nums">
                          {batch.seatsLeft} seats left
                        </span>
                        <span className="font-bold text-sky-600 tabular-nums">
                          {formatINR(batch.pricePerPerson)}
                        </span>
                      </div>
                    </div>
                  ))}
                  {filteredBatches.length === 0 && (
                    <p className="px-3.5 py-3 text-xs text-slate-500">
                      No fixed group batch in {monthFilter} — book custom private dates anytime!
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Staggered 2x2 Photo Grid matching screenshot */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="space-y-3.5">
                <div className="rounded-2xl overflow-hidden aspect-4/3 bg-slate-100 shadow-xs">
                  <SmartImage
                    src={profile.galleryImages[0]}
                    alt={`${profile.breadcrumbName} highlight 1`}
                    fallbackLabel={profile.breadcrumbName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden aspect-16/10 bg-slate-100 shadow-xs">
                  <SmartImage
                    src={profile.galleryImages[2]}
                    alt={`${profile.breadcrumbName} highlight 2`}
                    fallbackLabel={profile.breadcrumbName}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
              <div className="space-y-3.5 pt-4 sm:pt-6">
                <div className="rounded-2xl overflow-hidden aspect-16/10 bg-slate-100 shadow-xs">
                  <SmartImage
                    src={profile.galleryImages[1]}
                    alt={`${profile.breadcrumbName} highlight 3`}
                    fallbackLabel={profile.breadcrumbName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden aspect-4/3 bg-slate-100 shadow-xs">
                  <SmartImage
                    src={profile.galleryImages[3]}
                    alt={`${profile.breadcrumbName} highlight 4`}
                    fallbackLabel={profile.breadcrumbName}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Floating Circular Destination Switcher Bar matching screenshot */}
        <div className="mt-10 flex flex-col items-center">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg mb-4">
            <span className="px-4 py-1.5 text-xs font-semibold rounded-md bg-sky-600 text-white">
              INDIA DOMESTIC
            </span>
          </div>

          <div className="w-full max-w-5xl bg-white border border-slate-200 rounded-full px-4 sm:px-6 py-3 shadow-md overflow-x-auto">
            <div className="flex items-center justify-between gap-4 min-w-max sm:min-w-0">
              {DESTINATION_SWITCHER_ORDER.map((key) => {
                const item = DESTINATION_PROFILES[key];
                const isActive = destinationKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setReadMore(false);
                      setMonthFilter('All');
                      onSwitchDestination(key);
                    }}
                    className="flex flex-col items-center gap-1.5 group shrink-0 px-1"
                  >
                    <span
                      className={`w-12 h-12 rounded-full p-0.5 transition-transform duration-150 group-hover:scale-105 ${
                        isActive
                          ? 'bg-gradient-to-tr from-sky-600 to-emerald-500 shadow-sm'
                          : 'bg-slate-200 group-hover:bg-sky-300'
                      }`}
                    >
                      <span className="block w-full h-full rounded-full overflow-hidden bg-white p-0.5">
                        <SmartImage
                          src={item.avatarImage}
                          alt={item.shortLabel}
                          fallbackLabel={item.shortLabel}
                          className="w-full h-full object-cover rounded-full"
                        />
                      </span>
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        isActive ? 'text-sky-600 font-bold' : 'text-slate-600 group-hover:text-slate-900'
                      }`}
                    >
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Book Your Next Trip Section matching reference screenshot */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10 border-t border-slate-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Book Your Next Trip
          </h2>

          <div className="flex flex-wrap items-center gap-2">
            {MONTH_FILTERS.map((m) => {
              const active = monthFilter === m;
              return (
                <button
                  key={m}
                  type="button"
                  onClick={() => setMonthFilter(m)}
                  className={`px-4 py-1.5 text-xs font-semibold rounded-full border transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-sky-600 border-sky-600 text-white'
                      : 'bg-white border-slate-200 text-slate-700 hover:border-sky-300'
                  }`}
                >
                  {m}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tall Image Overlay Package Cards matching screenshot */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {matchingPackages.map((pkg) => {
            const mrp = Math.round(pkg.basePricePerPerson + 1500);
            return (
              <article
                key={pkg.id}
                className="group relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 text-white shadow-sm flex flex-col justify-end min-h-[410px]"
              >
                <SmartImage
                  src={pkg.image}
                  alt={pkg.title}
                  fallbackLabel={pkg.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/55 to-slate-950/20" />

                {/* Top Editorial Tag */}
                <div className="relative z-10 p-5 flex flex-col justify-between h-full">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white/95 bg-slate-950/45 backdrop-blur-xs px-3 py-1 rounded-full">
                      {pkg.state}
                    </span>
                    <span className="text-xs font-semibold text-amber-300 inline-flex items-center gap-1 bg-slate-950/45 px-2.5 py-1 rounded-full tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      {avgRating}
                    </span>
                  </div>

                  <div className="mt-auto space-y-3 pt-28">
                    <div>
                      <h3 className="text-lg font-bold text-white leading-snug">
                        {pkg.title}
                      </h3>
                      <p className="text-xs text-slate-200 mt-1 inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-sky-400 shrink-0" />
                        <span>Noida / Delhi NCR · {pkg.durationNights}N/{pkg.durationDays}D · {pkg.bestSeason}</span>
                      </p>
                    </div>

                    <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-white/15">
                      <div>
                        <span className="text-xs text-slate-400 line-through mr-1.5 tabular-nums">
                          {formatINR(mrp)}
                        </span>
                        <span className="text-xl font-bold text-white tabular-nums">
                          {formatINR(pkg.basePricePerPerson)}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold bg-sky-600 text-white px-2.5 py-1 rounded-md tabular-nums">
                        Save ₹1,500
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => onOpenPackage(pkg)}
                        className="py-2.5 px-3 text-xs font-semibold text-slate-900 bg-white rounded-lg hover:bg-slate-100 transition-colors"
                      >
                        View Itinerary
                      </button>
                      <button
                        type="button"
                        onClick={() => onBookPackage(pkg)}
                        className="py-2.5 px-3 text-xs font-semibold text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition-colors"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Seasonal & Custom Trip Banner matching bottom banner of screenshot */}
        <div className="mt-10 relative rounded-2xl overflow-hidden bg-slate-950 text-white">
          <SmartImage
            src={HERO_IMAGE}
            alt="Custom domestic trips from Noida Sector 76"
            fallbackLabel="Winter & Custom Trips"
            className="absolute inset-0 w-full h-full object-cover opacity-45"
          />
          <div className="relative z-10 p-6 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-sky-300">
                Custom Departures · Noida Sector 76
              </p>
              <h3 className="text-2xl sm:text-3xl font-bold text-white">
                Want private dates or custom hotels in {profile.breadcrumbName}?
              </h3>
              <p className="text-sm text-slate-200">
                Adjust days, upgrade to 4-star heritage havelis or homestays, and book with 25% advance. Need help? Call{' '}
                <a href={`tel:${COMPANY_INFO.phone}`} className="underline font-semibold text-white">
                  {COMPANY_INFO.formattedPhone}
                </a>
                .
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                onCustomizeState(
                  profile.stateFilter === 'All' ? 'Himachal Pradesh' : profile.stateFilter
                )
              }
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold text-slate-900 bg-white rounded-full hover:bg-slate-100 transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
            >
              <SlidersHorizontal className="w-4 h-4 text-sky-600" />
              <span>Customize {profile.shortLabel} Route</span>
            </button>
          </div>
        </div>
      </section>

      {/* State-Specific Traveller Reviews Embedded on Destination Page */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12 border-t border-slate-100">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
              Traveller Reviews for {profile.breadcrumbName}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
              {avgRating} ★ average across {matchingReviews.length} verified trips
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenReviews}
            className="inline-flex items-center gap-1 text-xs font-semibold text-sky-600 hover:underline"
          >
            <span>View All Reviews &amp; Write Yours</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {matchingReviews.slice(0, 4).map((rev) => (
            <article
              key={rev.id}
              className="border border-slate-200 rounded-xl p-5 bg-slate-50/50 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-sky-600">
                  {rev.state} · {rev.travelMonth}
                </span>
                <span className="inline-flex items-center gap-0.5 font-semibold text-slate-900 tabular-nums">
                  <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                  {rev.rating}.0
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-900">{rev.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{rev.comment}</p>
              <p className="text-xs font-medium text-slate-800 pt-1">
                {rev.reviewerName} · {rev.reviewerCity} · {rev.packageName}
              </p>
            </article>
          ))}
        </div>

        {/* Direct Desk Footer Strip on Destination Page */}
        <div className="mt-10 bg-slate-900 text-white rounded-2xl p-6 flex flex-wrap items-center justify-between gap-4">
          <div className="text-xs sm:text-sm space-y-1">
            <p className="font-semibold text-white">
              Trippy Junction — {COMPANY_INFO.addressLine1}, {COMPANY_INFO.addressLine2}
            </p>
            <p className="text-slate-300">
              Speak directly with our destination specialist for {profile.breadcrumbName}.
            </p>
          </div>
          <a
            href={`tel:${COMPANY_INFO.phone}`}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold text-white bg-sky-600 rounded-full hover:bg-sky-700 transition-colors tabular-nums"
          >
            <Phone className="w-4 h-4" />
            <span>Call {COMPANY_INFO.formattedPhone}</span>
          </a>
        </div>
      </section>
    </div>
  );
}
