import { memo } from "react";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { formatCurrency } from "../../utils/currency";
// Define styles for different destination types
const TYPE_STYLES = {
  Wildlife:
    "bg-emerald-950/75 text-emerald-100",
  Adventure:
    "bg-amber-950/75 text-amber-100",
  "Nature & Lakes":
    "bg-sky-950/75 text-sky-100",
  "Culture & History":
    "bg-purple-950/75 text-purple-100",
  "City & Culinary":
    "bg-rose-950/75 text-rose-100",
};

const DestinationCard = memo(function DestinationCard({
  destination,
  currency,
  onSelect,
}) {
  const badgeClass =
    TYPE_STYLES[destination.type] || "bg-stone-950/75 text-stone-100";

  return (
    <article className="group overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-emerald-400 hover:shadow-md dark:border-stone-800 dark:bg-stone-900 dark:hover:border-emerald-700">
      <button
        type="button"
        onClick={() => onSelect(destination)}
        aria-label={`View details for ${destination.title} in ${destination.location}`}
        className="flex h-full w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-emerald-600"
      >
        <div className="relative h-48 w-full overflow-hidden bg-stone-200 dark:bg-stone-800">
          <img
            src={destination.image}
            alt={`${destination.location}, Rwanda`}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/60 via-transparent to-transparent" />

          <span
            className={`absolute top-3 left-3 rounded-full px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur ${badgeClass}`}
          >
            {destination.type}
          </span>

          <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-white/90 px-2 py-0.5 text-xs font-bold text-stone-900 backdrop-blur dark:bg-stone-900/90 dark:text-amber-400">
            <Star
              className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
              aria-hidden="true"
            />
            {destination.rating.toFixed(1)}
          </span>

          <span className="absolute bottom-3 left-3 inline-flex items-center gap-1 rounded-full bg-stone-950/70 px-2.5 py-1 text-xs font-medium text-white backdrop-blur">
            <MapPin className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
            {destination.location} • {destination.region}
          </span>
        </div>

        <div className="flex flex-1 flex-col justify-between p-4">
          <h3 className="text-base font-bold text-stone-900 group-hover:text-emerald-700 dark:text-stone-100 dark:group-hover:text-emerald-400">
            {destination.title}
          </h3>

          <div className="mt-4 flex items-center justify-between border-t border-stone-100 pt-3 dark:border-stone-800">
            <span className="text-base font-extrabold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(destination.costRwf, currency)}
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-stone-700 transition group-hover:translate-x-0.5 group-hover:text-emerald-700 dark:text-stone-300 dark:group-hover:text-emerald-400">
              View Details
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </button>
    </article>
  );
});

export default DestinationCard;
