import { createSelector, createSlice, nanoid } from "@reduxjs/toolkit";
import { sessionEnded } from "../../app/sessionActions";
import { bookingSubmitted } from "../booking/bookingThunks";

export const DEFAULT_DAYS = [
  { id: "day-1", label: "Day 1", dayNumber: 1 },
  { id: "day-2", label: "Day 2", dayNumber: 2 },
  { id: "day-3", label: "Day 3", dayNumber: 3 },
];
// Maximum length of the history stack
const MAX_HISTORY_LENGTH = 25;

export const initialItineraryState = {
  days: DEFAULT_DAYS.map((day) => ({ ...day })),
  activities: [],
  past: [],
  future: [],
};

function createSnapshot(state) {
  return {
    days: state.days.map((day) => ({ ...day })),
    activities: state.activities.map((activity) => ({ ...activity })),
  };
}

function recordHistory(state) {
  const nextPast = [...state.past, createSnapshot(state)];
  if (nextPast.length > MAX_HISTORY_LENGTH) {
    nextPast.shift();
  }
  state.past = nextPast;
  state.future = [];
}

function reindexDay(activities, dayId) {
  const dayItems = activities
    .filter((item) => item.dayId === dayId)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  dayItems.forEach((item, index) => {
    item.order = index;
  });
}

function resetItineraryToDefault(state) {
  state.days = DEFAULT_DAYS.map((day) => ({ ...day }));
  state.activities = [];
  state.past = [];
  state.future = [];
}

const itinerarySlice = createSlice({
  name: "itinerary",
  initialState: initialItineraryState,
  reducers: {
    activityAdded: {
      reducer(state, action) {
        const {
          id,
          destinationId,
          title,
          location,
          region,
          type,
          durationHours,
          costRwf,
          dayId,
          note,
          addedAt,
        } = action.payload;

        const targetDayExists = state.days.some((day) => day.id === dayId);
        const resolvedDayId = targetDayExists
          ? dayId
          : state.days[0]?.id ?? "day-1";

        recordHistory(state);

        const currentDayCount = state.activities.filter(
          (item) => item.dayId === resolvedDayId
        ).length;

        state.activities.push({
          id,
          destinationId,
          title,
          location,
          region,
          type,
          durationHours,
          costRwf,
          dayId: resolvedDayId,
          order: currentDayCount,
          note,
          addedAt,
        });
      },
      prepare({ destination, dayId = "day-1", note = "" }) {
        return {
          payload: {
            id: nanoid(),
            destinationId: destination.id,
            title: destination.title,
            location: destination.location,
            region: destination.region,
            type: destination.type,
            durationHours: Number(destination.durationHours) || 0,
            costRwf: Number(destination.costRwf) || 0,
            dayId,
            note: String(note || "").trim(),
            addedAt: new Date().toISOString(),
          },
        };
      },
    },

    activityRemoved(state, action) {
      const activityId = action.payload;
      const target = state.activities.find((item) => item.id === activityId);
      if (!target) return;

      recordHistory(state);
      const affectedDayId = target.dayId;
      state.activities = state.activities.filter(
        (item) => item.id !== activityId
      );
      reindexDay(state.activities, affectedDayId);
    },

    dayReordered(state, action) {
      const { activityId, direction } = action.payload;
      const target = state.activities.find((item) => item.id === activityId);
      if (!target) return;

      const dayActivities = state.activities
        .filter((item) => item.dayId === target.dayId)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

      const currentIndex = dayActivities.findIndex(
        (item) => item.id === activityId
      );
      if (currentIndex === -1) return;

      const swapIndex =
        direction === "up" ? currentIndex - 1 : currentIndex + 1;
      if (swapIndex < 0 || swapIndex >= dayActivities.length) return;

      recordHistory(state);

      // Re-find references after recordHistory snapshot
      const refreshedDay = state.activities
        .filter((item) => item.dayId === target.dayId)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

      const first = refreshedDay[currentIndex];
      const second = refreshedDay[swapIndex];
      const tempOrder = first.order;
      first.order = second.order;
      second.order = tempOrder;
    },

    activityMovedToDay(state, action) {
      const { activityId, targetDayId } = action.payload;
      const target = state.activities.find((item) => item.id === activityId);
      if (!target || target.dayId === targetDayId) return;

      const dayExists = state.days.some((day) => day.id === targetDayId);
      if (!dayExists) return;

      recordHistory(state);

      const itemToMove = state.activities.find((item) => item.id === activityId);
      const sourceDayId = itemToMove.dayId;
      const targetCount = state.activities.filter(
        (item) => item.dayId === targetDayId
      ).length;

      itemToMove.dayId = targetDayId;
      itemToMove.order = targetCount;

      reindexDay(state.activities, sourceDayId);
      reindexDay(state.activities, targetDayId);
    },

    activityNoteUpdated(state, action) {
      const { activityId, note } = action.payload;
      const target = state.activities.find((item) => item.id === activityId);
      if (!target || target.note === note) return;

      recordHistory(state);
      const itemToUpdate = state.activities.find(
        (item) => item.id === activityId
      );
      itemToUpdate.note = note;
    },

    dayAdded(state) {
      recordHistory(state);
      const maxDayNumber = state.days.reduce(
        (max, day) => Math.max(max, day.dayNumber || 0),
        0
      );
      const nextNumber = maxDayNumber + 1;
      state.days.push({
        id: `day-${nextNumber}`,
        label: `Day ${nextNumber}`,
        dayNumber: nextNumber,
      });
    },

    itineraryUndone(state) {
      if (state.past.length === 0) return;
      const previous = state.past[state.past.length - 1];
      state.future = [createSnapshot(state), ...state.future].slice(
        0,
        MAX_HISTORY_LENGTH
      );
      state.past = state.past.slice(0, -1);
      state.days = previous.days.map((day) => ({ ...day }));
      state.activities = previous.activities.map((activity) => ({
        ...activity,
      }));
    },

    itineraryRedone(state) {
      if (state.future.length === 0) return;
      const next = state.future[0];
      state.past = [...state.past, createSnapshot(state)].slice(
        -MAX_HISTORY_LENGTH
      );
      state.future = state.future.slice(1);
      state.days = next.days.map((day) => ({ ...day }));
      state.activities = next.activities.map((activity) => ({ ...activity }));
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(bookingSubmitted.fulfilled, (state) => {
        resetItineraryToDefault(state);
      })
      .addCase(sessionEnded, (state) => {
        resetItineraryToDefault(state);
      });
  },
});

export const {
  activityAdded,
  activityRemoved,
  dayReordered,
  activityMovedToDay,
  activityNoteUpdated,
  dayAdded,
  itineraryUndone,
  itineraryRedone,
} = itinerarySlice.actions;

// Base selectors
export const selectItineraryDays = (state) => state.itinerary.days;
export const selectAllActivities = (state) => state.itinerary.activities;
export const selectCanUndoItinerary = (state) => state.itinerary.past.length > 0;
export const selectCanRedoItinerary = (state) =>
  state.itinerary.future.length > 0;

// Memoised selector for retrieving and sorting activities for a specific day
export const selectActivitiesForDay = createSelector(
  [selectAllActivities, (_state, dayId) => dayId],
  (activities, dayId) => {
    if (!dayId) return [];
    return activities
      .filter((activity) => activity.dayId === dayId)
      .toSorted((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }
);

// Memoised selector grouping and sorting all activities by dayId in a single stable map
export const selectActivitiesGroupedByDay = createSelector(
  [selectItineraryDays, selectAllActivities],
  (days, activities) => {
    const grouped = {};
    for (const day of days) {
      grouped[day.id] = [];
    }
    for (const activity of activities) {
      if (!grouped[activity.dayId]) {
        grouped[activity.dayId] = [];
      }
      grouped[activity.dayId].push(activity);
    }
    for (const dayId of Object.keys(grouped)) {
      grouped[dayId].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    }
    return grouped;
  }
);

export const selectTotalActivitiesCount = createSelector(
  [selectAllActivities],
  (activities) => activities.length
);

export const selectTotalDurationHours = createSelector(
  [selectAllActivities],
  (activities) =>
    activities.reduce(
      (total, activity) => total + (Number(activity.durationHours) || 0),
      0
    )
);

export const selectItineraryDaySummaries = createSelector(
  [selectItineraryDays, selectActivitiesGroupedByDay],
  (days, grouped) =>
    days.map((day) => {
      const items = grouped[day.id] ?? [];
      const subtotalRwf = items.reduce(
        (sum, item) => sum + (Number(item.costRwf) || 0),
        0
      );
      const totalHours = items.reduce(
        (sum, item) => sum + (Number(item.durationHours) || 0),
        0
      );
      return {
        id: day.id,
        label: day.label,
        count: items.length,
        subtotalRwf,
        totalHours,
      };
    })
);

export default itinerarySlice.reducer;
