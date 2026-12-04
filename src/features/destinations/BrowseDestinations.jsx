import { memo, useCallback, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AlertCircle, Compass, RefreshCw, Search, X } from "lucide-react";
import { useDestinationsQuery } from "./useDestinationsQuery";
import { useUrlFilters } from "../../hooks/useUrlFilters";
import {
  activityAdded,
  selectItineraryDays,
} from "../itinerary/itinerarySlice";
import { selectCurrency } from "../preferences/preferencesSlice";
import DestinationCard from "./DestinationCard";
import DestinationDetailModal from "./DestinationDetailModal";

const BrowseDestinations = memo(function BrowseDestinations() {
  // Local state: typing in the search box re-renders ONLY this section
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedDestination, setSelectedDestination] = useState(null);

  // URL state: region and type filters live in ?region=...&type=...
  const { region, type, setRegion, setType, clearUrlFilters } = useUrlFilters();

  const {
    data: destinations = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useDestinationsQuery();

  const dispatch = useDispatch();
  const days = useSelector(selectItineraryDays);
  const currency = useSelector(selectCurrency);

  const regions = useMemo(() => {
    const unique = new Set(destinations.map((item) => item.region));
    return ["all", ...Array.from(unique).sort()];
  }, [destinations]);

  const types = useMemo(() => {
    const unique = new Set(destinations.map((item) => item.type));
    return ["all", ...Array.from(unique).sort()];
  }, [destinations]);

  const filteredDestinations = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return destinations.filter((item) => {
      if (region !== "all" && item.region !== region) return false;
      if (type !== "all" && item.type !== type) return false;
      if (!query) return true;
      return (
        item.title.toLowerCase().includes(query) ||
        item.location.toLowerCase().includes(query) ||
        item.region.toLowerCase().includes(query) ||
        item.summary.toLowerCase().includes(query)
      );
    });
  }, [destinations, region, type, searchTerm]);

  const handleAddActivity = useCallback(
    (destination, dayId, note = "") => {
      dispatch(activityAdded({ destination, dayId, note }));
    },
    [dispatch]
  );

  const handleResetAllFilters = () => {
    setSearchTerm("");
    clearUrlFilters();
  };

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

        {!isLoading && !isError && (
          <span className="self-start rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 sm:self-auto dark:bg-emerald-950/60 dark:text-emerald-300">
            Showing {filteredDestinations.length} of {destinations.length}
          </span>
        )}
      </div>

      {/* Filter toolbar */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sm:col-span-2">
          <label
            htmlFor="destination-search"
            className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300"
          >
            Search destinations
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              id="destination-search"
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search Kigali, Musanze, Lake Kivu..."
              className="w-full rounded-lg border border-stone-300 bg-white py-2 pr-9 pl-9 text-sm text-stone-900 placeholder:text-stone-400 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="region-filter"
            className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300"
          >
            Region (URL filter)
          </label>
          <select
            id="region-filter"
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
          >
            {regions.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All regions" : item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="type-filter"
            className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300"
          >
            Activity type (URL filter)
          </label>
          <select
            id="type-filter"
            value={type}
            onChange={(e) => setType(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
          >
            {types.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All types" : item}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading state */}
      {isLoading && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"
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
            onClick={() => refetch()}
            className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-red-700"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry
          </button>
        </div>
      )}

      {/* Empty state */}
      {!isLoading && !isError && filteredDestinations.length === 0 && (
        <div className="mt-6 rounded-xl border border-dashed border-stone-300 bg-stone-50 p-8 text-center dark:border-stone-700 dark:bg-stone-800/40">
          <p className="text-base font-semibold text-stone-800 dark:text-stone-200">
            No destinations match your filters
          </p>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            Try clearing your search term or resetting the region and activity
            filters.
          </p>
          <button
            type="button"
            onClick={handleResetAllFilters}
            className="mt-4 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Clean Visual Destinations Grid (Details revealed on click) */}
      {!isLoading && !isError && filteredDestinations.length > 0 && (
        <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filteredDestinations.map((destination) => (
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
