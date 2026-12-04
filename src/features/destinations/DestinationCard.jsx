import { memo, useEffect, useState } from "react";
import { Clock, MapPin, Plus, Star } from "lucide-react";
import { formatCurrency } from "../../utils/currency";

const TYPE_STYLES = {
  Wildlife:
    "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/50 dark:text-emerald-200",
  Adventure:
    "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-200",
  "Nature & Lakes":
    "bg-sky-100 text-sky-800 dark:bg-sky-900/50 dark:text-sky-200",
  "Culture & History":
    "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200",
  "City & Culinary":
    "bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-200",
};

const DestinationCard = memo(function DestinationCard({
  destination,
  days,
  currency,
  onAddActivity,
}) {
  const [selectedDayId, setSelectedDayId] = useState(days[0]?.id ?? "day-1");
  const [justAdded, setJustAdded] = useState(false);

  useEffect(() => {
    if (!days.some((d) => d.id === selectedDayId) && days[0]?.id) {
      setSelectedDayId(days[0].id);
    }
  }, [days, selectedDayId]);

  const handleAdd = () => {
    onAddActivity(destination, selectedDayId);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1200);
  };

  const badgeClass =
    TYPE_STYLES[destination.type] ||
    "bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-200";
  const selectId = `day-select-${destination.id}`;

  return (
    <article className="flex flex-col justify-between rounded-xl border border-stone-200 bg-white p-4 shadow-sm transition hover:border-emerald-300 dark:border-stone-800 dark:bg-stone-900 dark:hover:border-emerald-700">
      <div>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${badgeClass}`}
          >
            {destination.type}
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
            <Star className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
            {destination.rating.toFixed(1)}
          </span>
        </div>

        <h3 className="text-base font-semibold text-stone-900 dark:text-stone-100">
          {destination.title}
        </h3>

        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500 dark:text-stone-400">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            {destination.location} ({destination.region})
          </span>
          <span className="inline-flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
            {destination.durationHours}h
          </span>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-300">
          {destination.summary}
        </p>

        {Array.isArray(destination.highlights) && destination.highlights.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {destination.highlights.map((highlight) => (
              <li
                key={highlight}
                className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-600 dark:bg-stone-800 dark:text-stone-300"
              >
                {highlight}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-4 border-t border-stone-100 pt-3 dark:border-stone-800">
        <div className="mb-3 flex items-baseline justify-between">
          <span className="text-xs font-medium uppercase tracking-wide text-stone-500 dark:text-stone-400">
            Activity Cost
          </span>
          <span className="text-base font-bold text-emerald-700 dark:text-emerald-400">
            {formatCurrency(destination.costRwf, currency)}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label htmlFor={selectId} className="sr-only">
            Select day for {destination.title}
          </label>
          <select
            id={selectId}
            value={selectedDayId}
            onChange={(e) => setSelectedDayId(e.target.value)}
            className="min-w-[92px] flex-1 rounded-lg border border-stone-300 bg-white px-2.5 py-2 text-sm text-stone-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
          >
            {days.map((day) => (
              <option key={day.id} value={day.id}>
                {day.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleAdd}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 active:scale-[0.99]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {justAdded ? "Added!" : "Add to trip"}
          </button>
        </div>
      </div>
    </article>
  );
});

export default DestinationCard;
