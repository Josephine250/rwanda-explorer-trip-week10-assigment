/**
 
 * Loaded exclusively through TanStack Query (never stored manually in Redux or Context).
 * @returns {Promise<Array<Object>>}
 */
export async function fetchDestinations() {
  const response = await fetch("/data/destinations.json");
  if (!response.ok) {
    throw new Error(`Failed to load destinations (HTTP ${response.status}).`);
  }
  // Parse the JSON response and validate that it is an array of destination objects
  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Invalid destinations payload received from server.");
  }
  return data;
}
