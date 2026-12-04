import { createAsyncThunk } from "@reduxjs/toolkit";
import { submitBooking } from "../../api/bookingApi";

/**
 * Async thunk for submitting the user's itinerary and traveller details
 * to the simulated booking API (500–1500 ms latency, 20% random failure).
 */
export const bookingSubmitted = createAsyncThunk(
  "booking/submitted",
  async (_, { getState, rejectWithValue }) => {
    try {
      const { itinerary, booking } = getState();
      if (!itinerary?.activities?.length) {
        return rejectWithValue("Cannot submit an empty itinerary.");
      }
      if (!booking?.traveller?.fullName?.trim() || !booking?.traveller?.email?.trim()) {
        return rejectWithValue("Traveller name and email are required.");
      }

      const result = await submitBooking({
        traveller: booking.traveller,
        activities: itinerary.activities,
      });
      return result;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "An unexpected error occurred.";
      return rejectWithValue(message);
    }
  }
);
