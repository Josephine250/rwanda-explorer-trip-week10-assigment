import { createSlice, nanoid } from "@reduxjs/toolkit";
import { sessionEnded } from "../../app/sessionActions";

export const initialNotificationsState = {
  toasts: [],
};
// Notifications slice for managing toast notifications in the application.
const notificationsSlice = createSlice({
  name: "notifications",
  initialState: initialNotificationsState,
  reducers: {
    toastAdded: {
      reducer(state, action) {
        state.toasts.push(action.payload);
        if (state.toasts.length > 4) {
          state.toasts.shift();
        }
      },
      prepare({ title, message, tone = "warning" }) {
        return {
          payload: {
            id: nanoid(),
            title,
            message,
            tone,
            createdAt: new Date().toISOString(),
          },
        };
      },
    },
    toastDismissed(state, action) {
      state.toasts = state.toasts.filter(
        (toast) => toast.id !== action.payload
      );
    },
    toastsCleared(state) {
      state.toasts = [];
    },
  },
  extraReducers: (builder) => {
    builder.addCase(sessionEnded, (state) => {
      state.toasts = [];
    });
  },
});

export const { toastAdded, toastDismissed, toastsCleared } =
  notificationsSlice.actions;

export const selectToasts = (state) => state.notifications.toasts;

export default notificationsSlice.reducer;
