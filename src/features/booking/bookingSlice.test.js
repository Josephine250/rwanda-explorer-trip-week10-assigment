import { describe, expect, it } from "vitest";
import { sessionEnded } from "../../app/sessionActions";
import bookingReducer, {
  checkoutStepChanged,
  initialBookingState,
  selectIsTravellerFormValid,
  travellerDetailsUpdated,
} from "./bookingSlice";
import { bookingSubmitted } from "./bookingThunks";

describe("bookingSlice reducer & async state machine", () => {
  it("validates traveller details and updates checkout steps", () => {
    let state = bookingReducer(
      initialBookingState,
      travellerDetailsUpdated({
        fullName: "Claudine Uwase",
        email: "claudine@example.rw",
        guests: 2,
      })
    );
 // Check that the traveller form is valid after updating details
    expect(selectIsTravellerFormValid({ booking: state })).toBe(true);

    state = bookingReducer(state, checkoutStepChanged("review"));
    expect(state.step).toBe("review");
  });

  it("transitions through pending, succeeded, and failed thunk states", () => {
    const submittingState = bookingReducer(initialBookingState, {
      type: bookingSubmitted.pending.type,
    });
    expect(submittingState.status).toBe("submitting");
    expect(submittingState.step).toBe("confirm");
    expect(submittingState.error).toBeNull();

    const succeededState = bookingReducer(submittingState, {
      type: bookingSubmitted.fulfilled.type,
      payload: {
        reference: "RWX-998877",
        timestamp: "2026-12-04T10:00:00.000Z",
      },
    });
    expect(succeededState.status).toBe("succeeded");
    expect(succeededState.reference).toBe("RWX-998877");

    const failedState = bookingReducer(submittingState, {
      type: bookingSubmitted.rejected.type,
      payload: "The booking service is currently busy.",
    });
    expect(failedState.status).toBe("failed");
    expect(failedState.error).toBe("The booking service is currently busy.");
  });

  it("resets booking state when sessionEnded is dispatched", () => {
    let state = bookingReducer(
      initialBookingState,
      travellerDetailsUpdated({
        fullName: "Jean Paul",
        email: "jp@example.rw",
      })
    );
    state = bookingReducer(state, {
      type: bookingSubmitted.fulfilled.type,
      payload: { reference: "RWX-ABC123", timestamp: "2026-12-04T10:00:00.000Z" },
    });

    const resetState = bookingReducer(state, sessionEnded());
    expect(resetState).toEqual(initialBookingState);
  });
});
