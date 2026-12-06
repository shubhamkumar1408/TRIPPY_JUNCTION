import { useMemo, useState } from 'react';
import { Check, Star, ThumbsUp } from 'lucide-react';
import { PACKAGES } from '../data/travelData';
import { StateReview, StateSlug } from '../types';

interface StateReviewsSectionProps {
  reviews: StateReview[];
  helpfulVotedIds: string[];
  onToggleHelpful: (reviewId: string) => void;
  onAddReview: (review: StateReview) => void;
}

const FILTER_OPTIONS: ('All States' | StateSlug)[] = [
  'All States',
  'Uttarakhand',
  'Rajasthan',
  'Himachal Pradesh',
];

const STATES: StateSlug[] = ['Uttarakhand', 'Rajasthan', 'Himachal Pradesh'];

export function StateReviewsSection({
  reviews,
  helpfulVotedIds,
  onToggleHelpful,
  onAddReview,
}: StateReviewsSectionProps) {
  const [selectedState, setSelectedState] = useState<'All States' | StateSlug>('All States');
  const [showWriteForm, setShowWriteForm] = useState(false);

  const [reviewerName, setReviewerName] = useState('');
  const [reviewerCity, setReviewerCity] = useState('');
  const [state, setState] = useState<StateSlug>('Uttarakhand');
  const [packageName, setPackageName] = useState(PACKAGES[0].title);
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const stateStats = useMemo(() => {
    return STATES.map((st) => {
      const list = reviews.filter((r) => r.state === st);
      const avg =
        list.length > 0
          ? (list.reduce((acc, r) => acc + r.rating, 0) / list.length).toFixed(1)
          : '5.0';
      return { state: st, count: list.length, avg };
    });
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    if (selectedState === 'All States') return reviews;
    return reviews.filter((r) => r.state === selectedState);
  }, [reviews, selectedState]);

  const handleStateSelectInForm = (newState: StateSlug) => {
    setState(newState);
    const firstPkg = PACKAGES.find((p) => p.state === newState);
    if (firstPkg) setPackageName(firstPkg.title);
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewerName.trim() || !reviewerCity.trim() || !title.trim() || comment.trim().length < 15) {
      setFormError('Please fill in your name, city, review headline, and at least 15 characters of feedback.');
      return;
    }
    setFormError('');
    const newReview: StateReview = {
      id: `rev-${Date.now()}`,
      state,
      reviewerName: reviewerName.trim(),
      reviewerCity: reviewerCity.trim(),
      packageName,
      travelMonth: new Date().toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }),
      rating,
      title: title.trim(),
      comment: comment.trim(),
      verifiedBooking: true,
      helpfulCount: 0,
    };
    onAddReview(newReview);
    setSelectedState(state);
    setReviewerName('');
    setReviewerCity('');
    setTitle('');
    setComment('');
    setRating(5);
    setShowWriteForm(false);
    setSubmittedNotice(true);
    setTimeout(() => setSubmittedNotice(false), 4000);
  };

  return (
    <section id="reviews" className="py-16 sm:py-20 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-blue-700 mb-1.5">
              State-by-State Traveller Reviews
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-slate-900 text-balance">
              Verified feedback from Uttarakhand, Rajasthan &amp; Himachal trips
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowWriteForm((prev) => !prev)}
            className="px-4 py-2.5 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors self-start md:self-auto whitespace-nowrap shrink-0"
          >
            {showWriteForm ? 'Cancel Review' : 'Write a State Review'}
          </button>
        </div>

        {/* Per-State Rating Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {stateStats.map((st) => (
            <button
              key={st.state}
              type="button"
              onClick={() => setSelectedState(st.state)}
              className={`text-left p-5 rounded-xl border transition-colors ${
                selectedState === st.state
                  ? 'border-blue-700 bg-blue-50/40'
                  : 'border-slate-200 bg-slate-50/60 hover:border-slate-300'
              }`}
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-base font-semibold text-slate-900">{st.state}</span>
                <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-900 tabular-nums">
                  <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                  {st.avg}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-1 tabular-nums">
                {st.count} verified traveller {st.count === 1 ? 'review' : 'reviews'}
              </p>
            </button>
          ))}
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {FILTER_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSelectedState(opt)}
                className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  selectedState === opt
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
          {submittedNotice && (
            <p className="text-xs font-medium text-blue-800">
              Thank you — your review has been published under {selectedState}.
            </p>
          )}
        </div>

        {/* Write a Review Form */}
        {showWriteForm && (
          <form
            onSubmit={handleSubmitReview}
            className="mb-8 bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4"
          >
            <h3 className="text-lg font-semibold text-slate-900">Share Your Trip Experience</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="rev-state" className="block text-xs font-medium text-slate-700 mb-1">
                  Destination State
                </label>
                <select
                  id="rev-state"
                  value={state}
                  onChange={(e) => handleStateSelectInForm(e.target.value as StateSlug)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {STATES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="rev-pkg" className="block text-xs font-medium text-slate-700 mb-1">
                  Package / Route Taken
                </label>
                <select
                  id="rev-pkg"
                  value={packageName}
                  onChange={(e) => setPackageName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                >
                  {PACKAGES.filter((p) => p.state === state).map((p) => (
                    <option key={p.id} value={p.title}>
                      {p.title}
                    </option>
                  ))}
                  <option value={`Custom ${state} Itinerary`}>Custom {state} Itinerary</option>
                </select>
              </div>
              <div>
                <span className="block text-xs font-medium text-slate-700 mb-1">Rating</span>
                <div className="flex items-center gap-1.5 h-[38px]">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      aria-label={`Rate ${star} stars`}
                      className="p-1"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          star <= rating
                            ? 'fill-amber-500 text-amber-500'
                            : 'text-slate-300'
                        }`}
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="rev-name" className="block text-xs font-medium text-slate-700 mb-1">
                  Your Name *
                </label>
                <input
                  id="rev-name"
                  type="text"
                  placeholder="e.g. Vikramaditya Kulkarni"
                  value={reviewerName}
                  onChange={(e) => setReviewerName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label htmlFor="rev-city" className="block text-xs font-medium text-slate-700 mb-1">
                  Home City *
                </label>
                <input
                  id="rev-city"
                  type="text"
                  placeholder="e.g. Noida, UP"
                  value={reviewerCity}
                  onChange={(e) => setReviewerCity(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                />
              </div>
            </div>

            <div>
              <label htmlFor="rev-title" className="block text-xs font-medium text-slate-700 mb-1">
                Review Headline *
              </label>
              <input
                id="rev-title"
                type="text"
                placeholder="Summarize the highlight of your route"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>

            <div>
              <label htmlFor="rev-comment" className="block text-xs font-medium text-slate-700 mb-1">
                Detailed Review *
              </label>
              <textarea
                id="rev-comment"
                rows={3}
                placeholder="Mention hotels, driver punctuality, route comfort, or custom planner support..."
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-lg"
              />
            </div>

            {formError && (
              <p className="text-xs font-medium text-red-700">{formError}</p>
            )}

            <div className="flex justify-end">
              <button
                type="submit"
                className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-700 rounded-lg hover:bg-blue-800 transition-colors"
              >
                Publish Review
              </button>
            </div>
          </form>
        )}

        {/* Review Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredReviews.map((review) => {
            const voted = helpfulVotedIds.includes(review.id);
            return (
              <article
                key={review.id}
                className="border border-slate-200 rounded-xl p-6 flex flex-col justify-between gap-4 bg-white"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-xs font-medium text-slate-500">
                      {review.state} · {review.travelMonth}
                    </p>
                    <div className="flex items-center gap-0.5" aria-label={`${review.rating} out of 5 stars`}>
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-3.5 h-3.5 ${
                            i < review.rating ? 'fill-amber-500 text-amber-500' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>

                  <h3 className="text-base font-semibold text-slate-900">{review.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{review.comment}</p>
                </div>

                <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-slate-900 inline-flex items-center gap-1.5">
                      <span>{review.reviewerName}</span>
                      {review.verifiedBooking && (
                        <span className="inline-flex items-center gap-0.5 text-blue-700 font-medium">
                          <Check className="w-3.5 h-3.5" />
                          Verified
                        </span>
                      )}
                    </p>
                    <p className="text-slate-500 mt-0.5">
                      {review.reviewerCity} · {review.packageName}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleHelpful(review.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
                      voted
                        ? 'border-blue-700 bg-blue-50 text-blue-800'
                        : 'border-slate-200 text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="tabular-nums">Helpful ({review.helpfulCount})</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
