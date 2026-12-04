/**
 * Fetches curated Rwanda destinations and activities from the local static API.
 * Loaded exclusively through TanStack Query (never stored manually in Redux or Context).
 * @returns {Promise<Array<Object>>}
 */
export async function fetchDestinations() {
  const response = await fetch("/data/destinations.json");
  if (!response.ok) {
    throw new Error(`Failed to load destinations (HTTP ${response.status}).`);
  }
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Invalid destinations payload received from server.");
  }
  return data;
}
