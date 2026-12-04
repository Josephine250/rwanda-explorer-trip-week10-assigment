import { createSelector, createSlice } from "@reduxjs/toolkit";
import { selectAllActivities } from "../itinerary/itinerarySlice";

export const DEFAULT_BUDGET_RWF = 300000;

export const initialBudgetState = {
  totalBudgetRwf: DEFAULT_BUDGET_RWF,
};

const budgetSlice = createSlice({
  name: "budget",
  initialState: initialBudgetState,
  reducers: {
    budgetLimitUpdated(state, action) {
      const parsed = Number(action.payload);
      if (!Number.isFinite(parsed) || parsed < 0) return;
      state.totalBudgetRwf = Math.round(parsed);
    },
    budgetReset(state) {
      state.totalBudgetRwf = DEFAULT_BUDGET_RWF;
    },
  },
});

export const { budgetLimitUpdated, budgetReset } = budgetSlice.actions;

// Base selector
export const selectTotalBudgetRwf = (state) => state.budget.totalBudgetRwf;

// Memoised derived budget selectors
export const selectTotalSpentRwf = createSelector(
  [selectAllActivities],
  (activities) =>
    activities.reduce(
      (sum, activity) => sum + (Number(activity.costRwf) || 0),
      0
    )
);

export const selectRemainingBudgetRwf = createSelector(
  [selectTotalBudgetRwf, selectTotalSpentRwf],
  (totalBudgetRwf, totalSpentRwf) => totalBudgetRwf - totalSpentRwf
);

export const selectIsOverBudget = createSelector(
  [selectTotalBudgetRwf, selectTotalSpentRwf],
  (totalBudgetRwf, totalSpentRwf) => totalSpentRwf > totalBudgetRwf
);

export const selectBudgetUtilizationPercent = createSelector(
  [selectTotalBudgetRwf, selectTotalSpentRwf],
  (totalBudgetRwf, totalSpentRwf) => {
    if (totalBudgetRwf <= 0) {
      return totalSpentRwf > 0 ? 100 : 0;
    }
    return Math.round((totalSpentRwf / totalBudgetRwf) * 100);
  }
);

export const selectBudgetSummary = createSelector(
  [
    selectTotalBudgetRwf,
    selectTotalSpentRwf,
    selectRemainingBudgetRwf,
    selectIsOverBudget,
    selectBudgetUtilizationPercent,
  ],
  (
    totalBudgetRwf,
    totalSpentRwf,
    remainingBudgetRwf,
    isOverBudget,
    utilizationPercent
  ) => ({
    totalBudgetRwf,
    totalSpentRwf,
    remainingBudgetRwf,
    isOverBudget,
    utilizationPercent,
    overageRwf: isOverBudget ? totalSpentRwf - totalBudgetRwf : 0,
  })
);

export default budgetSlice.reducer;
