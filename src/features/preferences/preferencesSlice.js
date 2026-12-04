import { createSlice } from "@reduxjs/toolkit";

export const initialPreferencesState = {
  theme: "light", // "light" | "dark"
  currency: "RWF", // "RWF" | "USD"
};
// Preferences slice for managing user preferences such as theme and currency.
const preferencesSlice = createSlice({
  name: "preferences",
  initialState: initialPreferencesState,
  reducers: {
    themeToggled(state) {
      state.theme = state.theme === "light" ? "dark" : "light";
    },
    themeSelected(state, action) {
      if (action.payload === "light" || action.payload === "dark") {
        state.theme = action.payload;
      }
    },
    currencyChanged(state, action) {
      if (action.payload === "RWF" || action.payload === "USD") {
        state.currency = action.payload;
      }
    },
  },
});

export const { themeToggled, themeSelected, currencyChanged } =
  preferencesSlice.actions;

export const selectTheme = (state) => state.preferences.theme;
export const selectCurrency = (state) => state.preferences.currency;

export default preferencesSlice.reducer;
