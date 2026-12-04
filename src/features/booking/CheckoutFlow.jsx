import { memo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  Loader2,
  LogIn,
  RefreshCw,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { formatCurrency } from "../../utils/currency";
import {
  selectItineraryDaySummaries,
  selectTotalActivitiesCount,
} from "../itinerary/itinerarySlice";
import { selectTotalSpentRwf } from "../budget/budgetSlice";
import { selectCurrency } from "../preferences/preferencesSlice";
import {
  bookingReset,
  checkoutStepChanged,
  selectBookingError,
  selectBookingReference,
  selectBookingStatus,
  selectBookingStep,
  selectBookingTimestamp,
  selectBookingTraveller,
  selectIsTravellerFormValid,
  travellerDetailsUpdated,
} from "./bookingSlice";
import { bookingSubmitted } from "./bookingThunks";
// Define the steps in the checkout flow
const STEPS = [
  { id: "traveller", label: "1. Traveller" },
  { id: "review", label: "2. Review" },
  { id: "confirm", label: "3. Confirm" },
];

const CheckoutFlow = memo(function CheckoutFlow({ onOpenSignIn }) {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useAuth();

  const step = useSelector(selectBookingStep);
  const status = useSelector(selectBookingStatus);
  const traveller = useSelector(selectBookingTraveller);
  const reference = useSelector(selectBookingReference);
  const timestamp = useSelector(selectBookingTimestamp);
  const error = useSelector(selectBookingError);
  const isTravellerValid = useSelector(selectIsTravellerFormValid);

  const daySummaries = useSelector(selectItineraryDaySummaries);
  const totalActivities = useSelector(selectTotalActivitiesCount);
  const totalSpentRwf = useSelector(selectTotalSpentRwf);
  const currency = useSelector(selectCurrency);

  const [validationError, setValidationError] = useState("");

  const handleFieldChange = (field, value) => {
    setValidationError("");
    dispatch(travellerDetailsUpdated({ [field]: value }));
  };

  const handleUseAccountDetails = () => {
    if (!user) return;
    setValidationError("");
    dispatch(
      travellerDetailsUpdated({
        fullName: user.name,
        email: user.email,
      })
    );
  };

  const handleContinueToReview = (e) => {
    e.preventDefault();
    if (!isTravellerValid) {
      setValidationError(
        "Please enter a valid full name, email address, and at least 1 guest."
      );
      return;
    }
    setValidationError("");
    dispatch(checkoutStepChanged("review"));
  };

  const handleSubmitBooking = () => {
    dispatch(bookingSubmitted());
  };

  return (
    <section
      aria-labelledby="checkout-heading"
      className="mx-auto max-w-2xl rounded-2xl border border-stone-200 bg-white/90 p-5 shadow-sm sm:p-6 dark:border-stone-800 dark:bg-stone-900/80"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="checkout-heading"
          className="flex items-center gap-2 text-xl font-bold text-stone-900 dark:text-stone-100"
        >
          <ClipboardCheck
            className="h-5 w-5 text-emerald-600"
            aria-hidden="true"
          />
          Trip Checkout
        </h2>
        <span className="rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-stone-700 dark:bg-stone-800 dark:text-stone-300">
          {status}
        </span>
      </div>

      {!isAuthenticated && onOpenSignIn && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-xs dark:border-stone-700 dark:bg-stone-800/70">
          <span className="text-stone-700 dark:text-stone-300">
            Have an explorer profile? Sign in to pre-fill your traveller info.
          </span>
          <button
            type="button"
            onClick={onOpenSignIn}
            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Sign in
          </button>
        </div>
      )}

      {/* Stepper indicator */}
      <nav aria-label="Checkout progress" className="mt-4">
        <ol className="grid grid-cols-3 gap-1.5 text-center text-xs">
          {STEPS.map((item) => {
            const isActive = step === item.id;
            return (
              <li
                key={item.id}
                aria-current={isActive ? "step" : undefined}
                className={`rounded-lg px-2 py-1.5 font-medium ${
                  isActive
                    ? "bg-emerald-600 text-white"
                    : "bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400"
                }`}
              >
                {item.label}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Step 1: Traveller Details */}
      {step === "traveller" && (
        <form onSubmit={handleContinueToReview} className="mt-5 space-y-3.5">
          {user && (!traveller.fullName || !traveller.email) && (
            <button
              type="button"
              onClick={handleUseAccountDetails}
              className="w-full rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-800 transition hover:bg-emerald-100 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200"
            >
              Fill from signed-in account ({user.name})
            </button>
          )}

          <div>
            <label
              htmlFor="traveller-name"
              className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300"
            >
              Full name *
            </label>
            <input
              id="traveller-name"
              type="text"
              required
              value={traveller.fullName}
              onChange={(e) => handleFieldChange("fullName", e.target.value)}
              placeholder="Aline Mukamana"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div>
            <label
              htmlFor="traveller-email"
              className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300"
            >
              Email address *
            </label>
            <input
              id="traveller-email"
              type="email"
              required
              value={traveller.email}
              onChange={(e) => handleFieldChange("email", e.target.value)}
              placeholder="aline@example.rw"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="traveller-phone"
                className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300"
              >
                Phone (optional)
              </label>
              <input
                id="traveller-phone"
                type="tel"
                value={traveller.phone}
                onChange={(e) => handleFieldChange("phone", e.target.value)}
                placeholder="+250 788 000 000"
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
            <div>
              <label
                htmlFor="traveller-guests"
                className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300"
              >
                Travellers *
              </label>
              <input
                id="traveller-guests"
                type="number"
                min="1"
                max="20"
                required
                value={traveller.guests}
                onChange={(e) =>
                  handleFieldChange(
                    "guests",
                    Math.max(1, Number(e.target.value) || 1)
                  )
                }
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="traveller-requests"
              className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300"
            >
              Special requests (optional)
            </label>
            <textarea
              id="traveller-requests"
              rows={2}
              value={traveller.specialRequests}
              onChange={(e) =>
                handleFieldChange("specialRequests", e.target.value)
              }
              placeholder="Vegetarian meals, Kigali airport pickup..."
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
          </div>

          {validationError && (
            <p
              role="alert"
              className="text-xs font-medium text-red-600 dark:text-red-400"
            >
              {validationError}
            </p>
          )}

          <button
            type="submit"
            className="w-full rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
          >
            Continue to Review
          </button>
        </form>
      )}

      {/* Step 2: Review */}
      {step === "review" && (
        <div className="mt-5 space-y-4">
          <div className="rounded-xl bg-stone-50 p-3.5 text-xs dark:bg-stone-800/70">
            <p className="font-semibold text-stone-900 dark:text-stone-100">
              Traveller Summary
            </p>
            <p className="mt-1 text-stone-700 dark:text-stone-300">
              {traveller.fullName} ({traveller.email}) • {traveller.guests}{" "}
              {traveller.guests === 1 ? "guest" : "guests"}
            </p>
            {traveller.phone && (
              <p className="text-stone-500 dark:text-stone-400">
                Phone: {traveller.phone}
              </p>
            )}
          </div>

          <div className="rounded-xl bg-stone-50 p-3.5 text-xs dark:bg-stone-800/70">
            <p className="font-semibold text-stone-900 dark:text-stone-100">
              Itinerary Breakdown ({totalActivities}{" "}
              {totalActivities === 1 ? "activity" : "activities"})
            </p>
            {totalActivities === 0 ? (
              <p className="mt-1 text-amber-700 dark:text-amber-300">
                Your itinerary is empty. Add at least one activity from Explore
                before confirming your booking.
              </p>
            ) : (
              <ul className="mt-2 space-y-1">
                {daySummaries.map((day) => (
                  <li
                    key={day.id}
                    className="flex items-center justify-between text-stone-700 dark:text-stone-300"
                  >
                    <span>
                      {day.label} ({day.count}{" "}
                      {day.count === 1 ? "item" : "items"})
                    </span>
                    <span className="font-semibold">
                      {formatCurrency(day.subtotalRwf, currency)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-2 flex items-center justify-between border-t border-stone-200 pt-2 text-sm font-bold text-stone-900 dark:border-stone-700 dark:text-stone-100">
              <span>Estimated Total</span>
              <span>{formatCurrency(totalSpentRwf, currency)}</span>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => dispatch(checkoutStepChanged("traveller"))}
              className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
            >
              Back
            </button>
            <button
              type="button"
              disabled={totalActivities === 0 || status === "submitting"}
              onClick={handleSubmitBooking}
              className="flex-1 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Confirm Booking
            </button>
          </div>
        </div>
      )}

      {/* Step 3: Confirm & Async Status (with aria-live) */}
      {step === "confirm" && (
        <div className="mt-5" aria-live="polite" aria-atomic="true">
          {status === "submitting" && (
            <div className="flex items-center gap-3 rounded-xl border border-stone-200 bg-stone-50 p-4 text-sm text-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200">
              <Loader2
                className="h-5 w-5 animate-spin text-emerald-600"
                aria-hidden="true"
              />
              <div>
                <p className="font-semibold">Submitting booking...</p>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Contacting Rwanda Explorer reservation desk.
                </p>
              </div>
            </div>
          )}

          {status === "failed" && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                <div>
                  <p className="font-semibold">Booking could not be completed</p>
                  <p className="mt-1 text-xs">{error}</p>
                </div>
              </div>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={handleSubmitBooking}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3 py-2 text-xs font-semibold text-white hover:bg-red-700"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  Retry Booking
                </button>
                <button
                  type="button"
                  onClick={() => dispatch(checkoutStepChanged("traveller"))}
                  className="rounded-lg border border-red-300 px-3 py-2 text-xs font-semibold hover:bg-red-100 dark:border-red-800 dark:hover:bg-red-900/40"
                >
                  Edit Details
                </button>
              </div>
            </div>
          )}

          {status === "succeeded" && (
            <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-100">
              <div className="flex items-start gap-2.5">
                <CheckCircle2
                  className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-bold">Booking Confirmed!</p>
                  <p className="mt-1 text-xs">
                    Reference:{" "}
                    <span className="rounded bg-white px-1.5 py-0.5 font-mono font-bold text-emerald-800 dark:bg-stone-900 dark:text-emerald-300">
                      {reference}
                    </span>
                  </p>
                  {timestamp && (
                    <p className="mt-1 text-[11px] opacity-80">
                      Confirmed at {new Date(timestamp).toLocaleString()}
                    </p>
                  )}
                  <p className="mt-2 text-xs opacity-90">
                    Your itinerary has been cleared automatically so you can
                    start planning your next trip.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => dispatch(bookingReset())}
                className="mt-3 w-full rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Plan Another Trip
              </button>
            </div>
          )}

          {status === "idle" && (
            <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300">
              <p>Ready to confirm your trip.</p>
              <button
                type="button"
                onClick={() => dispatch(checkoutStepChanged("review"))}
                className="mt-2 rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white"
              >
                Return to Review
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
});

export default CheckoutFlow;
