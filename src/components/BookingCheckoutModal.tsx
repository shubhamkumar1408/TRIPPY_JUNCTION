import { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  Printer,
  Smartphone,
  X,
} from 'lucide-react';
import { COMPANY_INFO, STATE_OVERVIEWS } from '../data/travelData';
import {
  BookingRecord,
  CustomItineraryDraft,
  PaymentMethod,
  PaymentPlan,
  StayTier,
  TransportMode,
  TravelPackage,
} from '../types';
import {
  formatDateReadable,
  formatINR,
  generateBookingRef,
  getDefaultStartDate,
} from '../utils/format';

export type CheckoutTarget =
  | { type: 'package'; pkg: TravelPackage }
  | { type: 'custom'; draft: CustomItineraryDraft };

interface BookingCheckoutModalProps {
  target: CheckoutTarget | null;
  onClose: () => void;
  onConfirmBooking: (booking: BookingRecord) => void;
  onGoToMyTrips: () => void;
}

export function BookingCheckoutModal({
  target,
  onClose,
  onConfirmBooking,
  onGoToMyTrips,
}: BookingCheckoutModalProps) {
  const initialTravellers = target?.type === 'custom' ? target.draft.travellers : 2;
  const initialDate =
    target?.type === 'custom' ? target.draft.startDate : getDefaultStartDate();
  const initialPickup =
    target?.type === 'custom'
      ? target.draft.pickupCity
      : 'Noida Sector 76 (Near Hanuman Mandir)';

  const [step, setStep] = useState<'details' | 'payment' | 'confirmed'>('details');
  const [travellers, setTravellers] = useState<number>(initialTravellers);
  const [startDate, setStartDate] = useState<string>(initialDate);
  const [pickupCity, setPickupCity] = useState<string>(initialPickup);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [specialRequests, setSpecialRequests] = useState('');
  const [formError, setFormError] = useState('');

  const [paymentPlan, setPaymentPlan] = useState<PaymentPlan>('25% Advance Deposit');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');
  const [paymentError, setPaymentError] = useState('');
  const [confirmedRecord, setConfirmedRecord] = useState<BookingRecord | null>(null);

  if (!target) return null;

  const isPackage = target.type === 'package';
  const state = isPackage ? target.pkg.state : target.draft.state;
  const tripTitle = isPackage ? target.pkg.title : target.draft.name;
  const days = isPackage ? target.pkg.durationDays : target.draft.days;
  const nights = isPackage ? target.pkg.durationNights : target.draft.days - 1;
  const stayTier: StayTier = isPackage
    ? '4-Star Heritage & Resort'
    : target.draft.stayTier;
  const transport: TransportMode = isPackage
    ? 'Private Innova Crysta'
    : target.draft.transport;
  const itinerary = isPackage ? target.pkg.itinerary : target.draft.dayPlans;
  const addons = isPackage
    ? []
    : target.draft.selectedAddonIds
        .map((id) => STATE_OVERVIEWS[state].popularActivities.find((a) => a.id === id)?.title)
        .filter((v): v is string => Boolean(v));

  const subtotal = isPackage
    ? target.pkg.basePricePerPerson * travellers
    : Math.round(target.draft.pricePerPerson * travellers);
  const gstAmount = Math.round(subtotal * 0.05);
  const totalAmount = subtotal + gstAmount;
  const payableNow =
    paymentPlan === 'Full Payment' ? totalAmount : Math.round(totalAmount * 0.25);
  const balanceDue = totalAmount - payableNow;

  const validateTravellerStep = () => {
    if (!customerName.trim() || customerName.trim().length < 2) {
      setFormError('Please enter the primary traveller’s full name.');
      return;
    }
    const digitsOnly = customerPhone.replace(/\D/g, '');
    if (digitsOnly.length < 10) {
      setFormError('Please enter a valid 10-digit Indian mobile number.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setFormError('Please enter a valid email address for your digital voucher.');
      return;
    }
    if (!startDate) {
      setFormError('Please pick a departure date.');
      return;
    }
    setFormError('');
    setStep('payment');
  };

  const handleCompletePayment = () => {
    if (paymentMethod === 'UPI') {
      if (!upiId.trim() || !upiId.includes('@')) {
        setPaymentError('Enter a valid UPI ID (for example, name@okhdfcbank or 9811xxxxxx@ybl).');
        return;
      }
    } else if (paymentMethod === 'Card') {
      const cleaned = cardNumber.replace(/\s/g, '');
      if (cleaned.length < 12 || !cardExpiry.trim() || cardCvv.trim().length < 3) {
        setPaymentError('Enter card number, expiry (MM/YY), and 3-digit CVV.');
        return;
      }
    }

    setPaymentError('');
    const record: BookingRecord = {
      bookingRef: generateBookingRef(),
      createdAt: new Date().toISOString(),
      state,
      tripTitle,
      sourceType: isPackage ? 'Curated Package' : 'Custom Itinerary',
      startDate,
      days,
      nights,
      travellers,
      stayTier,
      transport,
      pickupCity,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      customerEmail: customerEmail.trim(),
      specialRequests: specialRequests.trim(),
      itinerary,
      addons,
      subtotal,
      gstAmount,
      totalAmount,
      paidAmount: payableNow,
      balanceDue,
      paymentMethod,
      paymentPlan,
      paymentStatus:
        paymentPlan === 'Full Payment' ? 'Paid in Full' : 'Advance Paid (25%)',
      tripStatus: 'Confirmed',
      checklist: [
        { id: 'chk-1', label: 'Carry government photo ID (Aadhaar / Driving Licence)', checked: false },
        { id: 'chk-2', label: 'Keep digital Trippy Junction voucher saved offline', checked: true },
        {
          id: 'chk-3',
          label:
            state === 'Rajasthan'
              ? 'Sunglasses, cotton layers & evening shawl for fort walks'
              : 'Thermal layer, rain shell & comfortable walking shoes',
          checked: false,
        },
        { id: 'chk-4', label: `Confirm pickup timing with Noida desk (${COMPANY_INFO.phone})`, checked: false },
      ],
    };

    setConfirmedRecord(record);
    onConfirmBooking(record);
    setStep('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 sm:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="checkout-modal-title"
    >
      <div className="relative w-full max-w-3xl bg-white rounded-xl border border-slate-200 shadow-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200 shrink-0">
          <div>
            <p className="text-xs font-medium text-blue-700">
              {step === 'details'
                ? 'Step 1 of 2 · Traveller Details'
                : step === 'payment'
                  ? 'Step 2 of 2 · Integrated Payment'
                  : 'Booking Confirmed'}
            </p>
            <h2 id="checkout-modal-title" className="text-lg sm:text-xl font-semibold text-slate-900">
              {tripTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6">
          {step === 'details' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 space-y-4">
                <div>
                  <label htmlFor="bk-name" className="block text-xs font-medium text-slate-700 mb-1">
                    Primary Traveller Name *
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    placeholder="e.g. Rohan Sharma"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-phone" className="block text-xs font-medium text-slate-700 mb-1">
                      Mobile Number (WhatsApp) *
                    </label>
                    <input
                      id="bk-phone"
                      type="tel"
                      placeholder="10-digit mobile"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-email" className="block text-xs font-medium text-slate-700 mb-1">
                      Email for Itinerary Voucher *
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      placeholder="you@example.com"
                      value={customerEmail}
                      onChange={(e) => setCustomerEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="bk-date" className="block text-xs font-medium text-slate-700 mb-1">
                      Travel Start Date *
                    </label>
                    <input
                      id="bk-date"
                      type="date"
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-travellers" className="block text-xs font-medium text-slate-700 mb-1">
                      Number of Travellers
                    </label>
                    <input
                      id="bk-travellers"
                      type="number"
                      min={1}
                      max={16}
                      value={travellers}
                      onChange={(e) =>
                        setTravellers(Math.min(16, Math.max(1, Number(e.target.value) || 1)))
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg tabular-nums focus:outline-none focus:ring-2 focus:ring-blue-700"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="bk-pickup" className="block text-xs font-medium text-slate-700 mb-1">
                    Pickup Location
                  </label>
                  <select
                    id="bk-pickup"
                    value={pickupCity}
                    onChange={(e) => setPickupCity(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-700"
                  >
                    <option value="Noida Sector 76 (Near Hanuman Mandir)">
                      Noida Sector 76 (Near Hanuman Mandir)
                    </option>
                    <option value="Delhi NCR / IGI Airport">Delhi NCR / IGI Airport</option>
                    <option value="Gurgaon / Ghaziabad">Gurgaon / Ghaziabad</option>
                    <option value="Destination Railway Station / Airport">
                      Destination Railway Station / Airport
                    </option>
                  </select>
                </div>

                <div>
                  <label htmlFor="bk-notes" className="block text-xs font-medium text-slate-700 mb-1">
                    Room, Meal or Dietary Notes (Optional)
                  </label>
                  <textarea
                    id="bk-notes"
                    rows={2}
                    placeholder="e.g. Vegetarian meals, ground floor room for senior citizen"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                    {formError}
                  </p>
                )}
              </div>

              <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900">Integrated Trip Summary</h3>
                  <div className="text-xs text-slate-600 space-y-1.5">
                    <p>
                      <span className="text-slate-500">State:</span> {state}
                    </p>
                    <p>
                      <span className="text-slate-500">Duration:</span> {days} Days / {nights} Nights
                    </p>
                    <p>
                      <span className="text-slate-500">Stay:</span> {stayTier}
                    </p>
                    <p>
                      <span className="text-slate-500">Transport:</span> {transport}
                    </p>
                    {addons.length > 0 && (
                      <p>
                        <span className="text-slate-500">Add-ons:</span> {addons.join(', ')}
                      </p>
                    )}
                  </div>

                  <div className="border-t border-slate-200 pt-3 space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Subtotal ({travellers} pax)</span>
                      <span className="tabular-nums">{formatINR(subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>GST (5%)</span>
                      <span className="tabular-nums">{formatINR(gstAmount)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-slate-900 pt-2 border-t border-slate-200">
                      <span>Total Package Value</span>
                      <span className="tabular-nums">{formatINR(totalAmount)}</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={validateTravellerStep}
                  className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
                >
                  Continue to Payment
                </button>
              </div>
            </div>
          )}

          {step === 'payment' && (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 space-y-5">
                <div>
                  <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Choose Payment Plan
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(['25% Advance Deposit', 'Full Payment'] as PaymentPlan[]).map((plan) => {
                      const active = paymentPlan === plan;
                      const amt =
                        plan === 'Full Payment'
                          ? totalAmount
                          : Math.round(totalAmount * 0.25);
                      return (
                        <button
                          key={plan}
                          type="button"
                          onClick={() => setPaymentPlan(plan)}
                          className={`text-left p-3.5 rounded-lg border transition-colors ${
                            active
                              ? 'border-blue-700 bg-blue-50/50'
                              : 'border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <p className="text-xs font-medium text-slate-600">{plan}</p>
                          <p className="text-lg font-semibold text-slate-900 tabular-nums mt-0.5">
                            {formatINR(amt)}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {plan === 'Full Payment'
                              ? 'Zero balance due later'
                              : 'Pay remaining 75% 7 days before departure'}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
                    Payment Method
                  </span>
                  <div className="grid grid-cols-3 gap-2 p-1 bg-slate-100 rounded-lg mb-4">
                    {(
                      [
                        { id: 'UPI', label: 'UPI / QR', icon: Smartphone },
                        { id: 'Card', label: 'Card', icon: CreditCard },
                        { id: 'NetBanking', label: 'NetBanking', icon: Building2 },
                      ] as const
                    ).map((m) => {
                      const Icon = m.icon;
                      const active = paymentMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setPaymentMethod(m.id);
                            setPaymentError('');
                          }}
                          className={`inline-flex items-center justify-center gap-1.5 py-2 text-xs font-medium rounded-md transition-colors ${
                            active
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{m.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  {paymentMethod === 'UPI' && (
                    <div className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <label htmlFor="upi-input" className="block text-xs font-medium text-slate-700">
                        Enter UPI ID (GPay, PhonePe, Paytm, BHIM)
                      </label>
                      <input
                        id="upi-input"
                        type="text"
                        placeholder="e.g. rohan.sharma@okicici"
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
                      />
                      <p className="text-xs text-slate-500">
                        Zero UPI surcharge · Instant booking confirmation &amp; digital GST receipt.
                      </p>
                    </div>
                  )}

                  {paymentMethod === 'Card' && (
                    <div className="space-y-3 bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <div>
                        <label htmlFor="card-num" className="block text-xs font-medium text-slate-700 mb-1">
                          Card Number
                        </label>
                        <input
                          id="card-num"
                          type="text"
                          placeholder="4532 8812 3409 1122"
                          maxLength={19}
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value)}
                          className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="card-exp" className="block text-xs font-medium text-slate-700 mb-1">
                            Expiry (MM/YY)
                          </label>
                          <input
                            id="card-exp"
                            type="text"
                            placeholder="08/29"
                            maxLength={5}
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label htmlFor="card-cvv" className="block text-xs font-medium text-slate-700 mb-1">
                            CVV
                          </label>
                          <input
                            id="card-cvv"
                            type="password"
                            placeholder="•••"
                            maxLength={4}
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value)}
                            className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg font-mono"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {paymentMethod === 'NetBanking' && (
                    <div className="space-y-2.5 bg-slate-50 border border-slate-200 rounded-lg p-4">
                      <label htmlFor="bank-select" className="block text-xs font-medium text-slate-700">
                        Select Bank
                      </label>
                      <select
                        id="bank-select"
                        value={selectedBank}
                        onChange={(e) => setSelectedBank(e.target.value)}
                        className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg"
                      >
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>State Bank of India</option>
                        <option>Axis Bank</option>
                        <option>Kotak Mahindra Bank</option>
                      </select>
                    </div>
                  )}

                  {paymentError && (
                    <p className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 mt-3">
                      {paymentError}
                    </p>
                  )}
                </div>
              </div>

              <div className="md:col-span-5 bg-slate-50 border border-slate-200 rounded-xl p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-slate-900">Payment Breakdown</h3>
                  <div className="text-xs text-slate-600 space-y-1">
                    <p className="font-medium text-slate-900">{customerName}</p>
                    <p>
                      {formatDateReadable(startDate)} · {travellers} Travellers
                    </p>
                    <p>Pickup: {pickupCity}</p>
                  </div>

                  <div className="border-t border-slate-200 pt-3 space-y-1.5 text-sm">
                    <div className="flex justify-between text-slate-600">
                      <span>Total Trip Value (incl. GST)</span>
                      <span className="tabular-nums">{formatINR(totalAmount)}</span>
                    </div>
                    <div className="flex justify-between font-semibold text-slate-900">
                      <span>Paying Now</span>
                      <span className="text-blue-700 tabular-nums">{formatINR(payableNow)}</span>
                    </div>
                    {balanceDue > 0 && (
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Balance due before trip</span>
                        <span className="tabular-nums">{formatINR(balanceDue)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleCompletePayment}
                    className="w-full py-3 px-4 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors inline-flex items-center justify-center gap-2"
                  >
                    <Lock className="w-4 h-4" />
                    <span>Pay {formatINR(payableNow)} &amp; Confirm</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setStep('details')}
                    className="w-full py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Edit Traveller Details
                  </button>
                </div>
              </div>
            </div>
          )}

          {step === 'confirmed' && confirmedRecord && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-blue-50/70 border border-blue-200 rounded-xl p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-blue-700 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs font-semibold text-blue-800">
                      Booking Reference: <span className="font-mono">{confirmedRecord.bookingRef}</span>
                    </p>
                    <h3 className="text-lg font-semibold text-slate-900 mt-0.5">
                      {confirmedRecord.tripTitle} is confirmed
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      Voucher sent to {confirmedRecord.customerEmail} · Support desk:{' '}
                      {COMPANY_INFO.formattedPhone} (Noida Sector 76)
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 shrink-0"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border border-slate-200 rounded-lg p-4 text-xs">
                <div>
                  <span className="text-slate-500 block">Start Date</span>
                  <span className="font-semibold text-slate-900">
                    {formatDateReadable(confirmedRecord.startDate)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Paid ({confirmedRecord.paymentMethod})</span>
                  <span className="font-semibold text-blue-700 tabular-nums">
                    {formatINR(confirmedRecord.paidAmount)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Balance Remaining</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatINR(confirmedRecord.balanceDue)}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Pickup Point</span>
                  <span className="font-semibold text-slate-900 truncate block">
                    {confirmedRecord.pickupCity}
                  </span>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-slate-900 mb-2">
                  Integrated Itinerary Attached to Your Booking
                </h4>
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg max-h-56 overflow-y-auto">
                  {confirmedRecord.itinerary.map((d) => (
                    <div key={d.day} className="px-4 py-2.5 text-xs flex flex-wrap justify-between gap-2">
                      <span className="font-medium text-slate-900">
                        Day {d.day}: {d.title}
                      </span>
                      <span className="text-slate-500">
                        {d.location} · {d.stay}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onGoToMyTrips();
                  }}
                  className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800"
                >
                  Manage in My Trips
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
