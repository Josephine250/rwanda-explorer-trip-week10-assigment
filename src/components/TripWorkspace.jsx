import { useCallback, useMemo, useState } from "react";
import Sidebar from "./Sidebar";
import BrowseDestinations from "../features/destinations/BrowseDestinations";
import BudgetPanel from "../features/budget/BudgetPanel";
import ItineraryBuilder from "../features/itinerary/ItineraryBuilder";
import CheckoutFlow from "../features/booking/CheckoutFlow";
import { useDestinationsQuery } from "../features/destinations/useDestinationsQuery";
import { useUrlFilters } from "../hooks/useUrlFilters";

export default function TripWorkspace({ currentPage, onNavigate }) {
  // Local search state isolated to TripWorkspace so Header & ToastRegion do not re-render
  const [searchTerm, setSearchTerm] = useState("");
  const { region, type, setRegion, setType, clearUrlFilters } = useUrlFilters();

  const {
    data: destinations = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useDestinationsQuery();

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

  const handleResetFilters = useCallback(() => {
    setSearchTerm("");
    clearUrlFilters();
  }, [clearUrlFilters]);
 // Render the main workspace layout with conditional rendering based on the current page
  return (
    <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
      <div className="min-w-0 flex-1">
        {currentPage === "explore" && (
          <BrowseDestinations
            destinations={filteredDestinations}
            totalCount={destinations.length}
            isLoading={isLoading}
            isError={isError}
            error={error}
            onRetry={refetch}
            onResetFilters={handleResetFilters}
          />
        )}

        {currentPage === "itinerary" && (
          <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="xl:col-span-5">
              <BudgetPanel />
            </div>
            <div className="xl:col-span-7">
              <ItineraryBuilder />
            </div>
          </div>
        )}

        {currentPage === "checkout" && (
          <CheckoutFlow onOpenSignIn={() => onNavigate("signin")} />
        )}
      </div>

      <div className="w-full shrink-0 lg:sticky lg:top-20 lg:w-64">
        <Sidebar
          searchTerm={searchTerm}
          onSearchChange={setSearchTerm}
          region={region}
          type={type}
          regions={regions}
          types={types}
          onRegionChange={setRegion}
          onTypeChange={setType}
          onResetFilters={handleResetFilters}
          currentPage={currentPage}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}
