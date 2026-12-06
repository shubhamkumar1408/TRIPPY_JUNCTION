import { useState } from 'react';
import {
  Calendar,
  Check,
  ChevronDown,
  ChevronUp,
  CreditCard,
  Phone,
  Plus,
  Printer,
} from 'lucide-react';
import { COMPANY_INFO } from '../data/travelData';
import { BookingRecord } from '../types';
import { formatDateReadable, formatINR } from '../utils/format';

interface TripManagerSectionProps {
  bookings: BookingRecord[];
  onToggleChecklistItem: (bookingRef: string, itemId: string) => void;
  onAddChecklistItem: (bookingRef: string, label: string) => void;
  onPayRemainingBalance: (bookingRef: string) => void;
  onRescheduleDate: (bookingRef: string, newDate: string) => void;
  onScrollToPackages: () => void;
}

export function TripManagerSection({
  bookings,
  onToggleChecklistItem,
  onAddChecklistItem,
  onPayRemainingBalance,
  onRescheduleDate,
  onScrollToPackages,
}: TripManagerSectionProps) {
  const [expandedRef, setExpandedRef] = useState<string | null>(
    bookings[0]?.bookingRef ?? null
  );
  const [newTaskText, setNewTaskText] = useState<Record<string, string>>({});
  const [rescheduleRef, setRescheduleRef] = useState<string | null>(null);
  const [rescheduleDate, setRescheduleDate] = useState('');

  return (
    <section id="my-trips" className="py-16 sm:py-20 bg-slate-50 border-t border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-700 mb-1.5">
              Trip Management Hub
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              Manage your booked itineraries, balances &amp; checklists
            </h2>
            <p className="text-slate-600 mt-2 text-base">
              View day-by-day schedules, settle pending advance balances, update packing reminders, or reach our Sector 76 Noida trip desk directly.
            </p>
          </div>
          <a
            href={`tel:${COMPANY_INFO.phone}`}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-900 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
          >
            <Phone className="w-4 h-4 text-blue-700" />
            <span>Trip Support: {COMPANY_INFO.phone}</span>
          </a>
        </div>

        {bookings.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <h3 className="text-lg font-semibold text-slate-900">No upcoming trips booked yet</h3>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Choose a curated Uttarakhand, Rajasthan, or Himachal package—or build a custom route—to see your live trip management dashboard here.
            </p>
            <button
              type="button"
              onClick={onScrollToPackages}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
            >
              Explore Packages
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const isOpen = expandedRef === booking.bookingRef;
              const completedCount = booking.checklist.filter((c) => c.checked).length;

              return (
                <div
                  key={booking.bookingRef}
                  className="bg-white border border-slate-200 rounded-xl overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setExpandedRef(isOpen ? null : booking.bookingRef)}
                    className="w-full text-left p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="font-mono font-medium text-slate-900">
                          {booking.bookingRef}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-blue-700 font-medium">{booking.state}</span>
                        <span aria-hidden="true">·</span>
                        <span>{booking.tripStatus}</span>
                        <span aria-hidden="true">·</span>
                        <span>{booking.paymentStatus}</span>
                      </div>
                      <h3 className="text-lg font-semibold text-slate-900">{booking.tripTitle}</h3>
                      <p className="text-xs text-slate-600">
                        Departure {formatDateReadable(booking.startDate)} · {booking.days} Days /{' '}
                        {booking.nights} Nights · {booking.travellers} Travellers ·{' '}
                        {booking.transport}
                      </p>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                      <div className="text-left sm:text-right">
                        <span className="text-xs text-slate-500 block">Paid / Total</span>
                        <span className="text-sm font-semibold text-slate-900 tabular-nums">
                          {formatINR(booking.paidAmount)} / {formatINR(booking.totalAmount)}
                        </span>
                      </div>
                      {isOpen ? (
                        <ChevronUp className="w-5 h-5 text-slate-500" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-slate-500" />
                      )}
                    </div>
                  </button>

                  {isOpen && (
                    <div className="border-t border-slate-200 p-5 sm:p-6 space-y-6 bg-slate-50/40">
                      {/* Action & Payment Toolbar */}
                      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-lg p-4">
                        <div className="text-xs text-slate-600 space-y-0.5">
                          <p>
                            <span className="font-medium text-slate-900">Traveller:</span>{' '}
                            {booking.customerName} ({booking.customerPhone})
                          </p>
                          <p>
                            <span className="font-medium text-slate-900">Pickup:</span>{' '}
                            {booking.pickupCity}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2.5">
                          {booking.balanceDue > 0 && (
                            <button
                              type="button"
                              onClick={() => onPayRemainingBalance(booking.bookingRef)}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
                            >
                              <CreditCard className="w-3.5 h-3.5" />
                              <span>Pay Balance ({formatINR(booking.balanceDue)})</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setRescheduleRef(
                                rescheduleRef === booking.bookingRef ? null : booking.bookingRef
                              );
                              setRescheduleDate(booking.startDate);
                            }}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            <span>Change Date</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => window.print()}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Print Voucher</span>
                          </button>
                        </div>
                      </div>

                      {rescheduleRef === booking.bookingRef && (
                        <div className="flex flex-wrap items-center gap-3 bg-white border border-slate-200 rounded-lg p-4">
                          <label className="text-xs font-medium text-slate-700">
                            New Departure Date:
                          </label>
                          <input
                            type="date"
                            value={rescheduleDate}
                            onChange={(e) => setRescheduleDate(e.target.value)}
                            className="px-3 py-1.5 text-xs border border-slate-300 rounded-md"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (rescheduleDate) {
                                onRescheduleDate(booking.bookingRef, rescheduleDate);
                                setRescheduleRef(null);
                              }
                            }}
                            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 rounded-md hover:bg-slate-800"
                          >
                            Update Trip Date
                          </button>
                        </div>
                      )}

                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                        {/* Integrated Itinerary Timeline */}
                        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-5">
                          <h4 className="text-sm font-semibold text-slate-900 mb-3">
                            Confirmed Day-by-Day Itinerary
                          </h4>
                          <div className="divide-y divide-slate-100">
                            {booking.itinerary.map((day) => (
                              <div key={day.day} className="py-3 first:pt-0 last:pb-0 space-y-1">
                                <div className="flex flex-wrap items-baseline justify-between gap-2">
                                  <p className="text-xs font-semibold text-slate-900">
                                    Day {day.day}: {day.title}
                                  </p>
                                  <span className="text-xs text-slate-500">
                                    {day.location} · {day.meals}
                                  </span>
                                </div>
                                <p className="text-xs text-slate-600">{day.morning}</p>
                                <p className="text-xs text-slate-500">Stay: {day.stay}</p>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Interactive Trip Readiness Checklist */}
                        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-lg p-5 flex flex-col justify-between space-y-4">
                          <div>
                            <div className="flex items-baseline justify-between mb-3">
                              <h4 className="text-sm font-semibold text-slate-900">
                                Travel Readiness Checklist
                              </h4>
                              <span className="text-xs text-slate-500 tabular-nums">
                                {completedCount}/{booking.checklist.length} done
                              </span>
                            </div>
                            <ul className="space-y-2.5">
                              {booking.checklist.map((item) => (
                                <li key={item.id}>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onToggleChecklistItem(booking.bookingRef, item.id)
                                    }
                                    className="w-full text-left flex items-start gap-2.5 text-xs group"
                                  >
                                    <span
                                      className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 mt-0.5 transition-colors ${
                                        item.checked
                                          ? 'bg-blue-700 border-blue-700 text-white'
                                          : 'border-slate-300 bg-white group-hover:border-slate-400'
                                      }`}
                                    >
                                      {item.checked && <Check className="w-3 h-3" />}
                                    </span>
                                    <span
                                      className={
                                        item.checked
                                          ? 'line-through text-slate-400'
                                          : 'text-slate-700'
                                      }
                                    >
                                      {item.label}
                                    </span>
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>

                          <form
                            onSubmit={(e) => {
                              e.preventDefault();
                              const val = (newTaskText[booking.bookingRef] || '').trim();
                              if (!val) return;
                              onAddChecklistItem(booking.bookingRef, val);
                              setNewTaskText((prev) => ({ ...prev, [booking.bookingRef]: '' }));
                            }}
                            className="flex gap-2 pt-3 border-t border-slate-100"
                          >
                            <input
                              type="text"
                              placeholder="Add packing item or reminder..."
                              value={newTaskText[booking.bookingRef] || ''}
                              onChange={(e) =>
                                setNewTaskText((prev) => ({
                                  ...prev,
                                  [booking.bookingRef]: e.target.value,
                                }))
                              }
                              className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-700"
                            />
                            <button
                              type="submit"
                              aria-label="Add checklist item"
                              className="px-2.5 py-1.5 text-xs font-medium text-blue-800 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </form>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
