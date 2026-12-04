import {
  DEFAULT_DAYS,
  initialItineraryState,
} from "../features/itinerary/itinerarySlice";
import { initialBudgetState } from "../features/budget/budgetSlice";
import { initialPreferencesState } from "../features/preferences/preferencesSlice";

export const STORAGE_KEY = "rwanda_explorer_state_v1";

/**
 * Loads only persisted client slices (itinerary, budget, preferences).
 * Booking state, notifications, and auth intentionally do NOT survive refresh.
 */
export function loadPersistedState() {
  if (typeof window === "undefined" || !window.localStorage) {
    return undefined;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return undefined;

    const preloaded = {};

    if (parsed.itinerary && typeof parsed.itinerary === "object") {
      const days = Array.isArray(parsed.itinerary.days) && parsed.itinerary.days.length > 0
        ? parsed.itinerary.days
        : DEFAULT_DAYS.map((day) => ({ ...day }));
      const activities = Array.isArray(parsed.itinerary.activities)
        ? parsed.itinerary.activities
        : [];

      preloaded.itinerary = {
        ...initialItineraryState,
        days,
        activities,
        past: [],
        future: [],
      };
    }

    if (
      parsed.budget &&
      typeof parsed.budget.totalBudgetRwf === "number" &&
      Number.isFinite(parsed.budget.totalBudgetRwf)
    ) {
      preloaded.budget = {
        ...initialBudgetState,
        totalBudgetRwf: Math.max(0, Math.round(parsed.budget.totalBudgetRwf)),
      };
    }

    if (parsed.preferences && typeof parsed.preferences === "object") {
      const theme =
        parsed.preferences.theme === "dark" ? "dark" : "light";
      const currency =
        parsed.preferences.currency === "USD" ? "USD" : "RWF";
      preloaded.preferences = {
        ...initialPreferencesState,
        theme,
        currency,
      };
    }

    return Object.keys(preloaded).length > 0 ? preloaded : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Subscribes to the Redux store and persists itinerary, budget, and preferences
 * with throttling so rapid updates don't block the main thread.
 * @param {import("@reduxjs/toolkit").EnhancedStore} store
 * @param {number} throttleMs
 * @returns {() => void} Unsubscribe function
 */
export function setupStorePersistence(store, throttleMs = 400) {
  if (typeof window === "undefined" || !window.localStorage) {
    return () => {};
  }

  let prevDays = store.getState().itinerary.days;
  let prevActivities = store.getState().itinerary.activities;
  let prevBudget = store.getState().budget;
  let prevPreferences = store.getState().preferences;

  let timeoutId = null;
  let lastSavedAt = 0;

  const flushSave = () => {
    timeoutId = null;
    lastSavedAt = Date.now();
    try {
      const state = store.getState();
      const snapshot = {
        itinerary: {
          days: state.itinerary.days,
          activities: state.itinerary.activities,
        },
        budget: state.budget,
        preferences: state.preferences,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  };

  return store.subscribe(() => {
    const state = store.getState();
    const hasRelevantChange =
      state.itinerary.days !== prevDays ||
      state.itinerary.activities !== prevActivities ||
      state.budget !== prevBudget ||
      state.preferences !== prevPreferences;

    if (!hasRelevantChange) return;

    prevDays = state.itinerary.days;
    prevActivities = state.itinerary.activities;
    prevBudget = state.budget;
    prevPreferences = state.preferences;

    const elapsed = Date.now() - lastSavedAt;
    if (elapsed >= throttleMs && timeoutId === null) {
      flushSave();
    } else if (timeoutId === null) {
      timeoutId = window.setTimeout(flushSave, Math.max(0, throttleMs - elapsed));
    }
  });
}
