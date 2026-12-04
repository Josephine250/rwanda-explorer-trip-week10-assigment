import { describe, expect, it } from "vitest";
import { sessionEnded } from "../../app/sessionActions";
import { bookingSubmitted } from "../booking/bookingThunks";
import itineraryReducer, {
  activityAdded,
  activityMovedToDay,
  activityNoteUpdated,
  activityRemoved,
  dayAdded,
  dayReordered,
  initialItineraryState,
  itineraryRedone,
  itineraryUndone,
  selectActivitiesForDay,
  selectActivitiesGroupedByDay,
} from "./itinerarySlice";
// Sample destination data for testing
const sampleGorilla = {
  id: "dest-musanze-gorillas",
  title: "Volcanoes Park Mountain Gorilla Trek",
  location: "Musanze",
  region: "Northern",
  type: "Wildlife",
  durationHours: 6,
  costRwf: 195000,
};

const sampleKigali = {
  id: "dest-kigali-memorial",
  title: "Kigali Genocide Memorial & Heritage Walk",
  location: "Kigali",
  region: "Kigali",
  type: "Culture & History",
  durationHours: 3,
  costRwf: 35000,
};

const sampleKivu = {
  id: "dest-rubavu-kivu",
  title: "Lake Kivu Kayaking & Coffee Island",
  location: "Rubavu",
  region: "Western",
  type: "Nature & Lakes",
  durationHours: 4,
  costRwf: 55000,
};

describe("itinerarySlice reducer & selectors", () => {
  it("adds an activity with generated id via prepare without mutating previous state", () => {
    const prevState = Object.freeze({
      ...initialItineraryState,
      days: Object.freeze(initialItineraryState.days.map((d) => Object.freeze({ ...d }))),
      activities: Object.freeze([]),
      past: Object.freeze([]),
      future: Object.freeze([]),
    });

    const action = activityAdded({
      destination: sampleGorilla,
      dayId: "day-1",
      note: "Bring rain jacket",
    });

    expect(action.payload.id).toBeTruthy();
    expect(action.payload.addedAt).toBeTruthy();

    const nextState = itineraryReducer(prevState, action);

    expect(prevState.activities).toHaveLength(0);
    expect(nextState).not.toBe(prevState);
    expect(nextState.activities).toHaveLength(1);
    expect(nextState.activities[0]).toMatchObject({
      title: sampleGorilla.title,
      dayId: "day-1",
      order: 0,
      note: "Bring rain jacket",
      costRwf: 195000,
    });
  });

  it("reorders activities within a day using dayReordered", () => {
    let state = itineraryReducer(
      initialItineraryState,
      activityAdded({ destination: sampleKigali, dayId: "day-1" })
    );
    state = itineraryReducer(
      state,
      activityAdded({ destination: sampleGorilla, dayId: "day-1" })
    );

    const firstId = state.activities[0].id;
    const secondId = state.activities[1].id;

    state = itineraryReducer(
      state,
      dayReordered({ activityId: secondId, direction: "up" })
    );

    const sortedDay1 = selectActivitiesForDay({ itinerary: state }, "day-1");
    expect(sortedDay1.map((a) => a.id)).toEqual([secondId, firstId]);

    
    state = itineraryReducer(
      state,
      dayReordered({ activityId: secondId, direction: "down" })
    );
    const resorted = selectActivitiesForDay({ itinerary: state }, "day-1");
    expect(resorted.map((a) => a.id)).toEqual([firstId, secondId]);
  });

  it("moves an activity to another day and updates notes and removals cleanly", () => {
    let state = itineraryReducer(
      initialItineraryState,
      activityAdded({ destination: sampleKigali, dayId: "day-1" })
    );
    state = itineraryReducer(
      state,
      activityAdded({ destination: sampleKivu, dayId: "day-1" })
    );

    const kigaliId = state.activities[0].id;
    state = itineraryReducer(
      state,
      activityMovedToDay({ activityId: kigaliId, targetDayId: "day-2" })
    );
    state = itineraryReducer(
      state,
      activityNoteUpdated({ activityId: kigaliId, note: "9:00 AM guide" })
    );

    const grouped = selectActivitiesGroupedByDay({ itinerary: state });
    expect(grouped["day-1"]).toHaveLength(1);
    expect(grouped["day-2"]).toHaveLength(1);
    expect(grouped["day-2"][0].note).toBe("9:00 AM guide");

    state = itineraryReducer(state, activityRemoved(kigaliId));
    expect(state.activities).toHaveLength(1);
  });

  it("supports undo and redo with past/future history stacks and adding days", () => {
    let state = itineraryReducer(
      initialItineraryState,
      activityAdded({ destination: sampleKigali, dayId: "day-1" })
    );
    state = itineraryReducer(state, dayAdded());
    expect(state.days).toHaveLength(4);
    expect(state.activities).toHaveLength(1);

    state = itineraryReducer(state, itineraryUndone());
    expect(state.days).toHaveLength(3);
    expect(state.future).toHaveLength(1);

    state = itineraryReducer(state, itineraryUndone());
    expect(state.activities).toHaveLength(0);

    state = itineraryReducer(state, itineraryRedone());
    expect(state.activities).toHaveLength(1);
  });
// Test to ensure that the itinerary is cleared when a booking is submitted or the session ends, and that the selectActivitiesGroupedByDay selector is memoized when unrelated slices change.
  it("clears the itinerary on bookingSubmitted.fulfilled and sessionEnded via extraReducers", () => {
    let state = itineraryReducer(
      initialItineraryState,
      activityAdded({ destination: sampleGorilla, dayId: "day-1" })
    );
    state = itineraryReducer(state, dayAdded());
    expect(state.activities).toHaveLength(1);
    expect(state.days).toHaveLength(4);

    const afterBooking = itineraryReducer(state, {
      type: bookingSubmitted.fulfilled.type,
      payload: { reference: "RWX-123456" },
    });
    expect(afterBooking.activities).toHaveLength(0);
    expect(afterBooking.days).toHaveLength(3);
    expect(afterBooking.past).toHaveLength(0);

    const afterLogout = itineraryReducer(state, sessionEnded());
    expect(afterLogout.activities).toHaveLength(0);
    expect(afterLogout.days).toHaveLength(3);
  });

  it("memoises selectActivitiesGroupedByDay when unrelated slices change", () => {
    const itinerary = itineraryReducer(
      initialItineraryState,
      activityAdded({ destination: sampleKivu, dayId: "day-2" })
    );

    const rootA = { itinerary, budget: { totalBudgetRwf: 300000 } };
    const rootB = { itinerary, budget: { totalBudgetRwf: 500000 } };

    const resultA = selectActivitiesGroupedByDay(rootA);
    const resultB = selectActivitiesGroupedByDay(rootB);

    expect(resultB).toBe(resultA);
  });
});
