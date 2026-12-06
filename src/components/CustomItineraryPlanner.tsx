import { useMemo, useState } from 'react';
import { Calendar, Check, Edit3, Plus, RotateCcw, Users } from 'lucide-react';
import {
  generateDefaultCustomDays,
  STATE_OVERVIEWS,
  STAY_TIER_PRICING,
  TRANSPORT_PRICING,
} from '../data/travelData';
import {
  CustomItineraryDraft,
  ItineraryDay,
  StateSlug,
  StayTier,
  TransportMode,
  TripPace,
} from '../types';
import { formatINR } from '../utils/format';

interface CustomItineraryPlannerProps {
  draft: CustomItineraryDraft;
  onUpdateDraft: (next: CustomItineraryDraft) => void;
  onProceedToBooking: (draft: CustomItineraryDraft) => void;
}

const STATES: StateSlug[] = ['Uttarakhand', 'Rajasthan', 'Himachal Pradesh'];
const STAY_TIERS: StayTier[] = [
  'Boutique Homestay',
  '4-Star Heritage & Resort',
  'Luxury Mountain Retreat',
];
const TRANSPORTS: TransportMode[] = [
  'Private Innova Crysta',
  'Volvo + Local Cab',
  'Self-Drive SUV',
];
const PACES: TripPace[] = ['Relaxed', 'Balanced', 'Adventure'];
const PICKUP_CITIES = [
  'Noida Sector 76 (Near Hanuman Mandir)',
  'Delhi NCR / IGI Airport',
  'Gurgaon / Faridabad',
  'Destination Railhead / Airport',
];

export function computeCustomDraftPricing(
  state: StateSlug,
  days: number,
  travellers: number,
  stayTier: StayTier,
  transport: TransportMode,
  selectedAddonIds: string[]
) {
  const nights = Math.max(1, days - 1);
  const stayCostTotal = STAY_TIER_PRICING[stayTier].nightlyPerPerson * nights * travellers;
  const transportTotal = TRANSPORT_PRICING[transport].dailyGroupCost * days;
  const activities = STATE_OVERVIEWS[state].popularActivities;
  const addonsPerPerson = selectedAddonIds.reduce((sum, id) => {
    const found = activities.find((a) => a.id === id);
    return sum + (found ? found.costPerPerson : 0);
  }, 0);
  const addonsTotal = addonsPerPerson * travellers;
  const totalPrice = stayCostTotal + transportTotal + addonsTotal;
  const pricePerPerson = Math.round(totalPrice / Math.max(1, travellers));
  return { stayCostTotal, transportTotal, addonsTotal, totalPrice, pricePerPerson };
}

export function CustomItineraryPlanner({
  draft,
  onUpdateDraft,
  onProceedToBooking,
}: CustomItineraryPlannerProps) {
  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [customStopTitle, setCustomStopTitle] = useState('');
  const [customStopLocation, setCustomStopLocation] = useState('');

  const stateInfo = STATE_OVERVIEWS[draft.state];

  const pricing = useMemo(
    () =>
      computeCustomDraftPricing(
        draft.state,
        draft.days,
        draft.travellers,
        draft.stayTier,
        draft.transport,
        draft.selectedAddonIds
      ),
    [draft.state, draft.days, draft.travellers, draft.stayTier, draft.transport, draft.selectedAddonIds]
  );

  const applyUpdate = (partial: Partial<CustomItineraryDraft>) => {
    const nextState = partial.state ?? draft.state;
    const nextDays = partial.days ?? draft.days;
    const nextTravellers = partial.travellers ?? draft.travellers;
    const nextStayTier = partial.stayTier ?? draft.stayTier;
    const nextTransport = partial.transport ?? draft.transport;
    const nextAddons = partial.selectedAddonIds ?? draft.selectedAddonIds;

    const calc = computeCustomDraftPricing(
      nextState,
      nextDays,
      nextTravellers,
      nextStayTier,
      nextTransport,
      nextAddons
    );

    onUpdateDraft({
      ...draft,
      ...partial,
      totalPrice: calc.totalPrice,
      pricePerPerson: calc.pricePerPerson,
    });
  };

  const handleStateChange = (newState: StateSlug) => {
    if (newState === draft.state) return;
    const newPlan = generateDefaultCustomDays(newState, draft.days);
    applyUpdate({
      state: newState,
      name: `Custom ${newState} ${draft.days}-Day Journey`,
      selectedAddonIds: [],
      dayPlans: newPlan,
    });
    setEditingDay(null);
  };

  const handleDaysChange = (newDays: number) => {
    const clamped = Math.min(9, Math.max(3, newDays));
    const current = [...draft.dayPlans];
    let updatedDays: ItineraryDay[];
    if (clamped > current.length) {
      const template = generateDefaultCustomDays(draft.state, clamped);
      updatedDays = [
        ...current.slice(0, current.length - 1),
        ...template.slice(current.length - 1),
      ].map((d, idx) => ({ ...d, day: idx + 1 }));
    } else {
      updatedDays = current.slice(0, clamped).map((d, idx) => ({
        ...d,
        day: idx + 1,
        ...(idx === clamped - 1 ? { stay: 'Home Return' } : {}),
      }));
    }
    applyUpdate({
      days: clamped,
      name: `Custom ${draft.state} ${clamped}-Day Journey`,
      dayPlans: updatedDays,
    });
  };

  const toggleAddon = (addonId: string) => {
    const exists = draft.selectedAddonIds.includes(addonId);
    const nextAddons = exists
      ? draft.selectedAddonIds.filter((id) => id !== addonId)
      : [...draft.selectedAddonIds, addonId];
    applyUpdate({ selectedAddonIds: nextAddons });
  };

  const updateDayField = (dayNumber: number, field: keyof ItineraryDay, value: string) => {
    const nextPlan = draft.dayPlans.map((d) =>
      d.day === dayNumber ? { ...d, [field]: value } : d
    );
    applyUpdate({ dayPlans: nextPlan });
  };

  const handleAddCustomDay = () => {
    if (!customStopTitle.trim()) return;
    const nextDaysCount = Math.min(9, draft.days + 1);
    const insertIdx = Math.max(1, draft.dayPlans.length - 1);
    const newDay: ItineraryDay = {
      day: insertIdx + 1,
      title: customStopTitle.trim(),
      location: customStopLocation.trim() || draft.state,
      morning: `Scenic arrival and morning exploration at ${customStopLocation.trim() || customStopTitle.trim()}.`,
      afternoon: 'Local sightseeing, café stop, and flexible rest time.',
      evening: 'Sunset viewpoint and dinner at handpicked stay.',
      stay: `${draft.stayTier} in ${customStopLocation.trim() || draft.state}`,
      meals: 'Breakfast & Dinner',
    };
    const nextPlan = [
      ...draft.dayPlans.slice(0, insertIdx),
      newDay,
      ...draft.dayPlans.slice(insertIdx),
    ]
      .slice(0, nextDaysCount)
      .map((d, idx) => ({ ...d, day: idx + 1 }));

    applyUpdate({
      days: nextPlan.length,
      dayPlans: nextPlan,
    });
    setCustomStopTitle('');
    setCustomStopLocation('');
  };

  const handleResetPlan = () => {
    applyUpdate({
      days: 5,
      travellers: 2,
      stayTier: '4-Star Heritage & Resort',
      transport: 'Private Innova Crysta',
      pace: 'Balanced',
      selectedAddonIds: [],
      name: `Custom ${draft.state} 5-Day Journey`,
      dayPlans: generateDefaultCustomDays(draft.state, 5),
    });
    setEditingDay(null);
  };

  return (
    <section id="planner" className="py-16 sm:py-20 bg-slate-50 border-y border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-700 mb-1.5">
              Custom Itinerary Builder
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              Design your day-by-day domestic route with live pricing
            </h2>
            <p className="text-slate-600 mt-2.5 text-base">
              Pick your state, accommodation tier, transport from Noida NCR, and regional experiences. Every edit updates your itinerary and checkout quote instantaneously.
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetPlan}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Planner</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Configuration + Day Editor */}
          <div className="lg:col-span-8 space-y-6">
            {/* Step 1: State & Core Parameters */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-6">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2.5">
                  01. Choose State Destination
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg">
                  {STATES.map((st) => {
                    const active = draft.state === st;
                    return (
                      <button
                        key={st}
                        type="button"
                        onClick={() => handleStateChange(st)}
                        className={`px-4 py-2.5 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {st}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="planner-start-date" className="block text-xs font-medium text-slate-700 mb-1.5">
                    Departure Date
                  </label>
                  <div className="relative">
                    <input
                      id="planner-start-date"
                      type="date"
                      value={draft.startDate}
                      onChange={(e) => applyUpdate({ startDate: e.target.value })}
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Duration (Days)
                  </label>
                  <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => handleDaysChange(draft.days - 1)}
                      disabled={draft.days <= 3}
                      className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="flex-1 text-center text-sm font-semibold text-slate-900 tabular-nums">
                      {draft.days} Days / {draft.days - 1} Nights
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDaysChange(draft.days + 1)}
                      disabled={draft.days >= 9}
                      className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1.5">
                    Travellers
                  </label>
                  <div className="flex items-center border border-slate-300 rounded-lg bg-white overflow-hidden">
                    <button
                      type="button"
                      onClick={() => applyUpdate({ travellers: Math.max(1, draft.travellers - 1) })}
                      disabled={draft.travellers <= 1}
                      className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      −
                    </button>
                    <span className="flex-1 text-center text-sm font-semibold text-slate-900 tabular-nums inline-flex items-center justify-center gap-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      {draft.travellers}
                    </span>
                    <button
                      type="button"
                      onClick={() => applyUpdate({ travellers: Math.min(12, draft.travellers + 1) })}
                      disabled={draft.travellers >= 12}
                      className="px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Stay Tier & Transport */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2 border-t border-slate-100">
                <div>
                  <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    02. Stay Category
                  </span>
                  <div className="space-y-2">
                    {STAY_TIERS.map((tier) => {
                      const active = draft.stayTier === tier;
                      return (
                        <button
                          key={tier}
                          type="button"
                          onClick={() => applyUpdate({ stayTier: tier })}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            active
                              ? 'border-blue-700 bg-blue-50/60'
                              : 'border-slate-200 hover:border-slate-300 bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-slate-900">{tier}</span>
                            <span className="text-xs font-medium text-slate-700 tabular-nums">
                              {formatINR(STAY_TIER_PRICING[tier].nightlyPerPerson)}/night
                            </span>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {STAY_TIER_PRICING[tier].note}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                      03. Transport &amp; Pickup
                    </span>
                    <div className="space-y-2">
                      {TRANSPORTS.map((mode) => {
                        const active = draft.transport === mode;
                        return (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => applyUpdate({ transport: mode })}
                            className={`w-full text-left p-3 rounded-lg border transition-colors ${
                              active
                                ? 'border-blue-700 bg-blue-50/60'
                                : 'border-slate-200 hover:border-slate-300 bg-white'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-slate-900">{mode}</span>
                              <span className="text-xs font-medium text-slate-700 tabular-nums">
                                {formatINR(TRANSPORT_PRICING[mode].dailyGroupCost)}/day
                              </span>
                            </div>
                            <p className="text-xs text-slate-500 mt-0.5">
                              {TRANSPORT_PRICING[mode].note}
                            </p>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="pickup-select" className="block text-xs font-medium text-slate-700 mb-1">
                        Pickup Point
                      </label>
                      <select
                        id="pickup-select"
                        value={draft.pickupCity}
                        onChange={(e) => applyUpdate({ pickupCity: e.target.value })}
                        className="w-full px-3 py-2 text-xs bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700"
                      >
                        {PICKUP_CITIES.map((city) => (
                          <option key={city} value={city}>
                            {city}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-1">
                        Travel Pace
                      </label>
                      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                        {PACES.map((p) => (
                          <button
                            key={p}
                            type="button"
                            onClick={() => applyUpdate({ pace: p })}
                            className={`py-1.5 text-xs font-medium rounded-md transition-colors ${
                              draft.pace === p
                                ? 'bg-white text-slate-900 shadow-xs'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            {p}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Step 2: Regional Experiences */}
            <div className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
                <div>
                  <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    04. Add {draft.state} Experiences
                  </span>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Select permits, safaris, or guided walks to bundle directly into your booking.
                  </p>
                </div>
                <span className="text-xs font-medium text-slate-500 tabular-nums">
                  {draft.selectedAddonIds.length} selected
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {stateInfo.popularActivities.map((act) => {
                  const selected = draft.selectedAddonIds.includes(act.id);
                  return (
                    <button
                      key={act.id}
                      type="button"
                      onClick={() => toggleAddon(act.id)}
                      className={`text-left p-4 rounded-lg border transition-colors flex flex-col justify-between gap-2 ${
                        selected
                          ? 'border-blue-700 bg-blue-50/50'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-sm font-semibold text-slate-900">{act.title}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {act.location} · {act.duration} · {act.pace}
                          </p>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                            selected
                              ? 'bg-blue-700 border-blue-700 text-white'
                              : 'border-slate-300 bg-white'
                          }`}
                        >
                          {selected && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600">{act.description}</p>
                      <p className="text-xs font-semibold text-blue-800 tabular-nums">
                        + {formatINR(act.costPerPerson)} per person
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Step 3: Interactive Day-by-Day Editor */}
            <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    05. Day-by-Day Route Plan
                  </span>
                  <p className="text-sm text-slate-600 mt-0.5">
                    Click Edit on any day to personalize timings, hotels, or sightseeing notes.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg">
                {draft.dayPlans.map((day) => {
                  const isEditing = editingDay === day.day;
                  return (
                    <div key={day.day} className="p-4 space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="text-xs font-semibold text-blue-700 tabular-nums">
                              Day {day.day}
                            </span>
                            <h4 className="text-sm font-semibold text-slate-900">
                              {day.title}
                            </h4>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {day.location} · Stay: {day.stay} · {day.meals}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingDay(isEditing ? null : day.day)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors shrink-0"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isEditing ? 'Done' : 'Edit'}</span>
                        </button>
                      </div>

                      {isEditing ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">Day Title</label>
                            <input
                              type="text"
                              value={day.title}
                              onChange={(e) => updateDayField(day.day, 'title', e.target.value)}
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">Location / City</label>
                            <input
                              type="text"
                              value={day.location}
                              onChange={(e) => updateDayField(day.day, 'location', e.target.value)}
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">Morning Plan</label>
                            <input
                              type="text"
                              value={day.morning}
                              onChange={(e) => updateDayField(day.day, 'morning', e.target.value)}
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">Afternoon Plan</label>
                            <input
                              type="text"
                              value={day.afternoon}
                              onChange={(e) => updateDayField(day.day, 'afternoon', e.target.value)}
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">Evening &amp; Stay</label>
                            <input
                              type="text"
                              value={day.stay}
                              onChange={(e) => updateDayField(day.day, 'stay', e.target.value)}
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs text-slate-500 mb-1">Meals Included</label>
                            <input
                              type="text"
                              value={day.meals}
                              onChange={(e) => updateDayField(day.day, 'meals', e.target.value)}
                              className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                            />
                          </div>
                        </div>
                      ) : (
                        <p className="text-xs text-slate-600 leading-relaxed">
                          {day.morning} {day.afternoon}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {draft.days < 9 && (
                <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    placeholder="Add custom stop (e.g. Lansdowne Pine Forest Day)"
                    value={customStopTitle}
                    onChange={(e) => setCustomStopTitle(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                  <input
                    type="text"
                    placeholder="Town / Valley"
                    value={customStopLocation}
                    onChange={(e) => setCustomStopLocation(e.target.value)}
                    className="sm:w-44 px-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomDay}
                    disabled={!customStopTitle.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-xs font-medium text-blue-800 bg-blue-50 border border-blue-200 rounded-lg hover:bg-blue-100 disabled:opacity-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Insert Day</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Right Sticky Price & Booking Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
            <div>
              <span className="text-xs font-medium text-blue-700">{draft.state} Custom Plan</span>
              <h3 className="text-xl font-semibold text-slate-900 mt-0.5">{draft.name}</h3>
              <p className="text-xs text-slate-500 mt-1 inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                <span>
                  {draft.days} Days / {draft.days - 1} Nights · {draft.travellers}{' '}
                  {draft.travellers === 1 ? 'Traveller' : 'Travellers'}
                </span>
              </p>
            </div>

            <div className="border-t border-slate-200 pt-4 space-y-2.5 text-sm">
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  Stay ({draft.days - 1}N · {draft.stayTier})
                </span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {formatINR(pricing.stayCostTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>
                  Transport ({draft.days}D · {draft.transport})
                </span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {formatINR(pricing.transportTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Experiences ({draft.selectedAddonIds.length} added)</span>
                <span className="font-medium text-slate-900 tabular-nums">
                  {formatINR(pricing.addonsTotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-slate-500 text-xs pt-2 border-t border-slate-100">
                <span>5% GST (calculated at checkout)</span>
                <span className="tabular-nums">{formatINR(pricing.totalPrice * 0.05)}</span>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-slate-500">Total Trip Subtotal</span>
                <span className="text-2xl font-semibold text-slate-900 tabular-nums">
                  {formatINR(pricing.totalPrice)}
                </span>
              </div>
              <div className="flex items-baseline justify-between mt-1">
                <span className="text-xs text-slate-500">Per person estimate</span>
                <span className="text-sm font-medium text-blue-700 tabular-nums">
                  {formatINR(pricing.pricePerPerson)} / person
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                onProceedToBooking({
                  ...draft,
                  totalPrice: pricing.totalPrice,
                  pricePerPerson: pricing.pricePerPerson,
                })
              }
              className="w-full py-3 px-4 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
            >
              Book &amp; Pay for Custom Trip
            </button>

            <p className="text-xs text-slate-500 text-center leading-relaxed">
              Lock dates with 25% advance deposit. Need route advice? Call our Sector 76 Noida desk at{' '}
              <a href="tel:9422799162" className="font-semibold text-slate-800 hover:underline">
                9422799162
              </a>
              .
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
