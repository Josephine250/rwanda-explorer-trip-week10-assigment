import { describe, expect, it } from "vitest";
import { createAppStore } from "../../app/store";
import { activityAdded } from "../itinerary/itinerarySlice";
import { selectToasts } from "../notifications/notificationsSlice";
import budgetReducer, {budgetLimitUpdated,budgetReset,DEFAULT_BUDGET_RWF,initialBudgetState,selectBudgetSummary,selectIsOverBudget,selectRemainingBudgetRwf,selectTotalSpentRwf,} from "./budgetSlice";

const gorillaActivity = {
  id: "dest-musanze-gorillas",
  title: "Volcanoes Park Mountain Gorilla Trek",
  location: "Musanze",
  region: "Northern",
  type: "Wildlife",
  durationHours: 6,
  costRwf: 195000,
};

const safariActivity = {
  id: "dest-akagera-safari",
  title: "Akagera Big Five Full-Day Game Drive",
  location: "Akagera",
  region: "Eastern",
  type: "Wildlife",
  durationHours: 8,
  costRwf: 145000,
};

describe("budgetSlice reducer, selectors & over-budget listener", () => {
  it("updates budget limit safely and ignores invalid negative values", () => {
    let state = budgetReducer(initialBudgetState, budgetLimitUpdated(500000));
    expect(state.totalBudgetRwf).toBe(500000);
// Negative budget limit is ignored, state remains unchanged
    state = budgetReducer(state, budgetLimitUpdated(-200));
    expect(state.totalBudgetRwf).toBe(500000);

    state = budgetReducer(state, budgetReset());
    expect(state.totalBudgetRwf).toBe(DEFAULT_BUDGET_RWF);
  });

  it("derives spent, remaining, and over-budget status via memoised selectors", () => {
    const store = createAppStore();
    store.dispatch(budgetLimitUpdated(250000));
    store.dispatch(
      activityAdded({ destination: gorillaActivity, dayId: "day-1" })
    );

    expect(selectTotalSpentRwf(store.getState())).toBe(195000);
    expect(selectRemainingBudgetRwf(store.getState())).toBe(55000);
    expect(selectIsOverBudget(store.getState())).toBe(false);

    store.dispatch(
      activityAdded({ destination: safariActivity, dayId: "day-2" })
    );

    const summary = selectBudgetSummary(store.getState());
    expect(summary.totalSpentRwf).toBe(340000);
    expect(summary.remainingBudgetRwf).toBe(-90000);
    expect(summary.isOverBudget).toBe(true);
    expect(summary.overageRwf).toBe(90000);
    expect(summary.utilizationPercent).toBe(136);
  });

  it("dispatches a warning toast via listenerMiddleware when crossing over budget", () => {
    const store = createAppStore();
    store.dispatch(budgetLimitUpdated(200000));
    store.dispatch(
      activityAdded({ destination: gorillaActivity, dayId: "day-1" })
    );
    expect(selectToasts(store.getState())).toHaveLength(0);

    // Adding safari crosses 200,000 RWF -> listener middleware emits one toast
    store.dispatch(
      activityAdded({ destination: safariActivity, dayId: "day-2" })
    );
    const toasts = selectToasts(store.getState());
    expect(toasts).toHaveLength(1);
    expect(toasts[0].title).toBe("Budget exceeded");
  });
});
