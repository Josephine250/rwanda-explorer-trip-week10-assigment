import { useCallback, useEffect, useState } from "react";

function readFiltersFromUrl() {
  if (typeof window === "undefined") {
    return { region: "all", type: "all" };
  }
  const params = new URLSearchParams(window.location.search);
  return {
    region: params.get("region") || "all",
    type: params.get("type") || "all",
  };
}

/**
 * Stores destination region and type filters in the browser URL query string
 * so filtered views are shareable and survive page refreshes.
 */
export function useUrlFilters() {
  const [filters, setFilters] = useState(readFiltersFromUrl);

  useEffect(() => {
    const handlePopState = () => {
      setFilters(readFiltersFromUrl());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const updateUrl = useCallback((nextFilters) => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);

    if (nextFilters.region && nextFilters.region !== "all") {
      params.set("region", nextFilters.region);
    } else {
      params.delete("region");
    }

    if (nextFilters.type && nextFilters.type !== "all") {
      params.set("type", nextFilters.type);
    } else {
      params.delete("type");
    }
// Update the browser URL without reloading the page
    const query = params.toString();
    const nextUrl = query
      ? `${window.location.pathname}?${query}${window.location.hash}`
      : `${window.location.pathname}${window.location.hash}`;
    window.history.replaceState(null, "", nextUrl);
  }, []);

  const setRegion = useCallback(
    (region) => {
      setFilters((prev) => {
        const next = { ...prev, region };
        updateUrl(next);
        return next;
      });
    },
    [updateUrl]
  );

  const setType = useCallback(
    (type) => {
      setFilters((prev) => {
        const next = { ...prev, type };
        updateUrl(next);
        return next;
      });
    },
    [updateUrl]
  );

  const clearUrlFilters = useCallback(() => {
    const next = { region: "all", type: "all" };
    setFilters(next);
    updateUrl(next);
  }, [updateUrl]);

  return {
    region: filters.region,
    type: filters.type,
    setRegion,
    setType,
    clearUrlFilters,
  };
}
