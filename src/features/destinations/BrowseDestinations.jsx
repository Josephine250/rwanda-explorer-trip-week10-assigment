import { memo, useCallback, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AlertCircle, Compass, RefreshCw } from "lucide-react";
import {
  activityAdded,
  selectItineraryDays,
} from "../itinerary/itinerarySlice";
import { selectCurrency } from "../preferences/preferencesSlice";
import DestinationCard from "./DestinationCard";
import DestinationDetailModal from "./DestinationDetailModal";

const BrowseDestinations = memo(function BrowseDestinations({
  destinations,
  totalCount,
  isLoading,
  isError,
  error,
  onRetry,
  onResetFilters,
}) {
  const [selectedDestination, setSelectedDestination] = useState(null);

  const dispatch = useDispatch();
  const days = useSelector(selectItineraryDays);
  const currency = useSelector(selectCurrency);

  const handleAddActivity = useCallback(
    (destination, dayId, note = "") => {
      dispatch(activityAdded({ destination, dayId, note }));
    },
    [dispatch]
  );

  return (
    <section
      aria-labelledby="browse-heading"
      className="rounded-2xl border border-stone-200 bg-white/80 p-4 shadow-sm sm:p-6 dark:border-stone-800 dark:bg-stone-900/70"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2
            id="browse-heading"
            className="flex items-center gap-2 text-xl font-bold text-stone-900 dark:text-stone-100"
          >
            <Compass className="h-5 w-5 text-emerald-600" aria-hidden="true" />
            Explore Rwanda Destinations
          </h2>
          <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">
            Click any destination card to reveal full details and add it to your
            trip.
          </p>
        </div>
        // Display the total number of destinations when not loading or in an error state
        {!isLoading && !isError && (
          <span className="self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:self-auto dark:bg-emerald-950/60 dark:text-emerald-300">
            Showing {destinations.length} of {totalCount}
          </span>
        )}
      </div>

     
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
        >
          <span className="sr-only">Loading Rwanda destinations...</span>
          {[1, 2, 3, 4, 5, 6].map((skeleton) => (
            <div
              key={skeleton}
              className="h-72 animate-pulse rounded-2xl border border-stone-200 bg-stone-100 dark:border-stone-800 dark:bg-stone-800/60"
            />
          ))}
        </div>
      )}

      {/* Error state */}
      {isError && (
        <div
          role="alert"
          className="mt-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center dark:border-red-900/60 dark:bg-red-950/40"
        >
          <div className="flex items-start gap-2.5 text-sm text-red-800 dark:text-red-200">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Unable to load destinations</p>
              <p className="mt-0.5 text-xs opacity-90">
                {error instanceof Error
                  ? error.message
                  : "Unknown network error."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && destinations.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center dark:border-stone-700 dark:bg-stone-800/40">
          <p className="text-base font-semibold text-stone-800 dark:text-stone-200">
            No destinations match your filters
          </p>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Try clearing your search term or resetting the region and activity
            filters in the sidebar.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Clean Visual Destinations Grid (Details revealed on click) */}
      {!isLoading && !isError && destinations.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {destinations.map((destination) => (
            <DestinationCard
              key={destination.id}
              destination={destination}
              currency={currency}
              onSelect={setSelectedDestination}
            />
          ))}
        </div>
      )}

      <DestinationDetailModal
        destination={selectedDestination}
        days={days}
        currency={currency}
        onAddActivity={handleAddActivity}
        onClose={() => setSelectedDestination(null)}
      />
    </section>
  );
});

export default BrowseDestinations;
