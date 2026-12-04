import { useEffect, useState } from "react";
import { Check, Clock, MapPin, Plus, Star, X } from "lucide-react";
import { formatCurrency } from "../../utils/currency";
// Modal component to display detailed information about a selected destination and allow adding it to the itinerary
export default function DestinationDetailModal({
  destination,
  days,
  currency,
  onAddActivity,
  onClose,
}) {
  const [selectedDayId, setSelectedDayId] = useState(days[0]?.id ?? "day-1");
  const [note, setNote] = useState("");
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    if (!destination) return;
    setNote("");
    setAddedFeedback(false);
    if (!days.some((d) => d.id === selectedDayId) && days[0]?.id) {
      setSelectedDayId(days[0].id);
    }
  }, [destination, days, selectedDayId]);

  useEffect(() => {
    if (!destination) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [destination, onClose]);

  if (!destination) return null;

  const handleAdd = (e) => {
    e.preventDefault();
    onAddActivity(destination, selectedDayId, note);
    setAddedFeedback(true);
    window.setTimeout(() => {
      setAddedFeedback(false);
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-destination-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stone-200 bg-white shadow-2xl dark:border-stone-800 dark:bg-stone-900">
        {/* Hero image */}
        <div className="relative h-56 w-full bg-stone-200 sm:h-72 dark:bg-stone-800">
          <img
            src={destination.image}
            alt={`${destination.location} — ${destination.title}`}
            className="h-full w-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close destination details"
            className="absolute top-3 right-3 rounded-full bg-stone-950/70 p-2 text-white backdrop-blur transition hover:bg-stone-950"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          <div className="absolute right-3 bottom-3 left-3 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-stone-950/75 px-3 py-1 text-xs font-semibold text-white backdrop-blur">
              {destination.type}
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/95 px-2.5 py-1 text-xs font-bold text-stone-950">
              <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              {destination.rating.toFixed(1)}
            </span>
          </div>
        </div>

        {/* Full details revealed on click */}
        <div className="p-5 sm:p-6">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h3
                id="modal-destination-title"
                className="text-xl font-bold text-stone-900 dark:text-stone-100"
              >
                {destination.title}
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-600 dark:text-stone-400">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  {destination.location} • {destination.region} Province
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                  {destination.durationHours} hours
                </span>
              </div>
            </div>

            <div className="text-right">
              <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
                Price per person
              </p>
              <p className="text-xl font-extrabold text-emerald-700 dark:text-emerald-400">
                {formatCurrency(destination.costRwf, currency)}
              </p>
            </div>
          </div>

          <p className="mt-4 text-sm leading-relaxed text-stone-700 dark:text-stone-300">
            {destination.summary}
          </p>

          {Array.isArray(destination.highlights) && destination.highlights.length > 0 && (
            <div className="mt-4">
              <h4 className="text-xs font-semibold uppercase tracking-wide text-stone-500 dark:text-stone-400">
                Experience Highlights
              </h4>
              <ul className="mt-2 flex flex-wrap gap-2">
                {destination.highlights.map((item) => (
                  <li
                    key={item}
                    className="rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700 dark:bg-stone-800 dark:text-stone-200"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Add to Itinerary Form */}
          <form
            onSubmit={handleAdd}
            className="mt-6 rounded-xl border border-stone-200 bg-stone-50 p-4 dark:border-stone-800 dark:bg-stone-950/60"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="modal-day-select"
                  className="mb-1 block text-xs font-semibold text-stone-700 dark:text-stone-300"
                >
                  Schedule on day
                </label>
                <select
                  id="modal-day-select"
                  value={selectedDayId}
                  onChange={(e) => setSelectedDayId(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                >
                  {days.map((day) => (
                    <option key={day.id} value={day.id}>
                      {day.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="modal-note-input"
                  className="mb-1 block text-xs font-semibold text-stone-700 dark:text-stone-300"
                >
                  Optional trip note
                </label>
                <input
                  id="modal-note-input"
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Morning departure, camera gear..."
                  className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-800"
              >
                Close
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
              >
                {addedFeedback ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    Added to Itinerary!
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    Add to Itinerary
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
