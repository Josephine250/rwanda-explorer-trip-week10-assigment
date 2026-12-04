import { configureStore } from "@reduxjs/toolkit";
import itineraryReducer from "../features/itinerary/itinerarySlice";
import budgetReducer from "../features/budget/budgetSlice";
import bookingReducer from "../features/booking/bookingSlice";
import preferencesReducer from "../features/preferences/preferencesSlice";
import notificationsReducer from "../features/notifications/notificationsSlice";
import { listenerMiddleware } from "./listenerMiddleware";
import { loadPersistedState, setupStorePersistence } from "./persistence";

export function createAppStore(preloadedState) {
  return configureStore({
    reducer: {
      itinerary: itineraryReducer,
      budget: budgetReducer,
      booking: bookingReducer,
      preferences: preferencesReducer,
      notifications: notificationsReducer,
    },
    preloadedState,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware().prepend(listenerMiddleware.middleware),
    devTools: import.meta.env?.DEV !== false,
  });
}

export const store = createAppStore(loadPersistedState());
setupStorePersistence(store, 400);
