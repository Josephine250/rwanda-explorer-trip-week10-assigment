/**
 * Simulates submitting a booking payload to an external API with a 500–1500 ms
 * network delay and a 20% random failure rate so retry flows can be tested.
 * @param {Object} payload - The booking payload containing traveller details and activities.
 * @returns {Promise<Object>} The booking confirmation object with reference ID.
 */
export async function submitBooking(payload) {
  if (!payload || typeof payload !== "object") {
    throw new TypeError("Invalid payload provided for booking submission.");
  }

  const delay = Math.floor(500 + Math.random() * 1000);
  await new Promise((resolve) => setTimeout(resolve, delay));

  if (Math.random() < 0.2) {
    throw new Error("The booking service is currently busy. Please try again.");
  }
 // Generate a random booking reference and timestamp for the confirmation
  const randomRef = Math.random().toString(36).substring(2, 8).toUpperCase();
  return {
    reference: `RWX-${randomRef}`,
    timestamp: new Date().toISOString(),
    ...payload,
  };
}
