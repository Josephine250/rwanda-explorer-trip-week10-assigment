import { useQuery } from "@tanstack/react-query";
import { fetchDestinations } from "../../api/destinationsApi";

/**
 * Server-data hook powered by TanStack Query.
 * Server state stays inside React Query cache and is never duplicated into Redux or Context.
 */
export function useDestinationsQuery() {
  return useQuery({
    queryKey: ["destinations"],
    queryFn: fetchDestinations,
    staleTime: 5 * 60 * 1000,
    retry: 1,
  });
}
