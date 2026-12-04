import { createSelector, createSlice } from "@reduxjs/toolkit";
import { sessionEnded } from "../../app/sessionActions";
import { bookingSubmitted } from "./bookingThunks";

export const initialBookingState = {
  step: "traveller", // "traveller" | "review" | "confirm"
  status: "idle", // "idle" | "submitting" | "succeeded" | "failed"
  traveller: {
    fullName: "",
    email: "",
    phone: "",
    guests: 1,
    specialRequests: "",
  },
  // Booking reference and timestamp are set only after successful submission
  reference: null,
  timestamp: null,
  error: null,
};

function resetBookingState(state) {
  state.step = initialBookingState.step;
  state.status = initialBookingState.status;
  state.traveller = { ...initialBookingState.traveller };
  state.reference = null;
  state.timestamp = null;
  state.error = null;
}

const bookingSlice = createSlice({
  name: "booking",
  initialState: initialBookingState,
  reducers: {
    travellerDetailsUpdated(state, action) {
      state.traveller = {
        ...state.traveller,
        ...action.payload,
      };
    },
    checkoutStepChanged(state, action) {
      const validSteps = ["traveller", "review", "confirm"];
      if (!validSteps.includes(action.payload)) return;
      state.step = action.payload;
    },
    bookingReset(state) {
      resetBookingState(state);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bookingSubmitted.pending, (state) => {
        state.status = "submitting";
        state.error = null;
        state.step = "confirm";
      })
      .addCase(bookingSubmitted.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.reference = action.payload.reference;
        state.timestamp = action.payload.timestamp;
        state.error = null;
        state.step = "confirm";
      })
      .addCase(bookingSubmitted.rejected, (state, action) => {
        state.status = "failed";
        state.error =
          action.payload ||
          action.error?.message ||
          "Booking submission failed.";
        state.step = "confirm";
      })
      .addCase(sessionEnded, (state) => {
        resetBookingState(state);
      });
  },
});

export const { travellerDetailsUpdated, checkoutStepChanged, bookingReset } =
  bookingSlice.actions;

// Base selectors
export const selectBookingStep = (state) => state.booking.step;
export const selectBookingStatus = (state) => state.booking.status;
export const selectBookingTraveller = (state) => state.booking.traveller;
export const selectBookingReference = (state) => state.booking.reference;
export const selectBookingTimestamp = (state) => state.booking.timestamp;
export const selectBookingError = (state) => state.booking.error;

export const selectIsTravellerFormValid = createSelector(
  [selectBookingTraveller],
  (traveller) =>
    Boolean(
      traveller.fullName?.trim() &&
        traveller.email?.trim() &&
        traveller.email.includes("@") &&
        Number(traveller.guests) >= 1
    )
);

export default bookingSlice.reducer;
