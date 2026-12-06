import { Check, MapPin, X } from 'lucide-react';
import { StateReview, TravelPackage } from '../types';
import { formatINR } from '../utils/format';
import { SmartImage } from './SmartImage';

interface PackageModalProps {
  pkg: TravelPackage | null;
  stateReviews: StateReview[];
  onClose: () => void;
  onBookPackage: (pkg: TravelPackage) => void;
  onCustomizePackage: (pkg: TravelPackage) => void;
}

export function PackageModal({
  pkg,
  stateReviews,
  onClose,
  onBookPackage,
  onCustomizePackage,
}: PackageModalProps) {
  if (!pkg) return null;

  const avgRating =
    stateReviews.length > 0
      ? (stateReviews.reduce((sum, r) => sum + r.rating, 0) / stateReviews.length).toFixed(1)
      : '4.9';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pkg-modal-title"
    >
      <div className="relative w-full max-w-4xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 shrink-0">
          <div className="min-w-0">
            <p className="text-xs font-medium text-blue-600">
              {pkg.state} · {pkg.durationDays} Days / {pkg.durationNights} Nights · {avgRating} ★ ({stateReviews.length} state reviews)
            </p>
            <h2 id="pkg-modal-title" className="text-xl sm:text-2xl font-semibold text-slate-900 truncate">
              {pkg.title}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close package details"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-6 items-stretch">
            <div className="md:col-span-3 rounded-lg overflow-hidden aspect-4/3 bg-slate-100">
              <SmartImage
                src={pkg.image}
                alt={pkg.title}
                fallbackLabel={pkg.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-2 flex flex-col justify-between bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-4">
              <div className="space-y-3">
                <div>
                  <span className="text-xs text-slate-500">Route</span>
                  <p className="text-sm font-medium text-slate-900 mt-0.5 flex items-start gap-1.5">
                    <MapPin className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{pkg.routeSummary}</span>
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-500 block">Best Season</span>
                    <span className="font-medium text-slate-900">{pkg.bestSeason}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Group Format</span>
                    <span className="font-medium text-slate-900">{pkg.groupSize}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200">
                <span className="text-xs text-slate-500">Starting package fare</span>
                <div className="flex items-baseline gap-1.5 mt-0.5">
                  <span className="text-2xl font-semibold text-slate-900 tabular-nums">
                    {formatINR(pkg.basePricePerPerson)}
                  </span>
                  <span className="text-xs text-slate-500">per person (twin sharing)</span>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Book with 25% advance deposit or customize every day in our trip planner.
                </p>
              </div>
            </div>
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-900 mb-3">Package Highlights</h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-slate-700">
              {pkg.highlights.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-base font-semibold text-slate-900 mb-4">Day-by-Day Itinerary</h3>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
              {pkg.itinerary.map((day) => (
                <div key={day.day} className="p-4 sm:p-5 space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h4 className="text-sm sm:text-base font-semibold text-slate-900">
                      Day {day.day}: {day.title}
                    </h4>
                    <span className="text-xs text-slate-500">
                      {day.location} · {day.meals}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs sm:text-sm text-slate-600 pt-1">
                    <div>
                      <span className="font-medium text-slate-800 block mb-0.5">Morning</span>
                      {day.morning}
                    </div>
                    <div>
                      <span className="font-medium text-slate-800 block mb-0.5">Afternoon</span>
                      {day.afternoon}
                    </div>
                    <div>
                      <span className="font-medium text-slate-800 block mb-0.5">Evening & Stay</span>
                      {day.evening} ({day.stay})
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
            <div className="border border-slate-200 rounded-lg p-5">
              <h3 className="font-semibold text-slate-900 mb-2.5">Included in Package</h3>
              <ul className="space-y-2 text-slate-600">
                {pkg.inclusions.map((inc) => (
                  <li key={inc} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                    <span>{inc}</span>
                  </li>
                ))}
              </ul>
            </div>
            <div className="border border-slate-200 rounded-lg p-5 bg-slate-50/70">
              <h3 className="font-semibold text-slate-900 mb-2.5">Excluded / Optional</h3>
              <ul className="space-y-2 text-slate-600">
                {pkg.exclusions.map((exc) => (
                  <li key={exc}>· {exc}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-t border-slate-200 bg-slate-50 shrink-0">
          <button
            type="button"
            onClick={() => onCustomizePackage(pkg)}
            className="px-4 py-2.5 text-sm font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
          >
            Customize in Planner
          </button>
          <button
            type="button"
            onClick={() => onBookPackage(pkg)}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
          >
            Book &amp; Pay ({formatINR(pkg.basePricePerPerson)}/person)
          </button>
        </div>
      </div>
    </div>
  );
}
