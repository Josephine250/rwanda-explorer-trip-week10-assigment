import { useCallback, useEffect, useState } from "react";

const VALID_PAGES = ["explore", "itinerary", "checkout", "signin"];

function readPageFromUrl() {
  if (typeof window === "undefined") return "explore";
  const params = new URLSearchParams(window.location.search);
  const page = params.get("page");
  return VALID_PAGES.includes(page) ? page : "explore";
}

/**
 * Lightweight URL-synced page navigation hook supporting
 * Explore, Itinerary & Budget, Checkout, and dedicated Sign In views.
 */
export function useAppRoute() {
  const [page, setPage] = useState(readPageFromUrl);

  useEffect(() => {
    const handlePopState = () => {
      setPage(readPageFromUrl());
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const navigate = useCallback((nextPage) => {
    const resolved = VALID_PAGES.includes(nextPage) ? nextPage : "explore";
    setPage(resolved);

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (resolved === "explore") {
        params.delete("page");
      } else {
        params.set("page", resolved);
      }
      const query = params.toString();
      const nextUrl = query
        ? `${window.location.pathname}?${query}`
        : window.location.pathname;
      window.history.pushState(null, "", nextUrl);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, []);

  return { page, navigate };
}
