import { createListenerMiddleware, isAnyOf } from "@reduxjs/toolkit";
import {
  activityAdded,
  activityRemoved,
  itineraryRedone,
  itineraryUndone,
} from "../features/itinerary/itinerarySlice";
import {
  budgetLimitUpdated,
  budgetReset,
  selectIsOverBudget,
  selectTotalBudgetRwf,
  selectTotalSpentRwf,
} from "../features/budget/budgetSlice";
import { selectCurrency } from "../features/preferences/preferencesSlice";
import { toastAdded } from "../features/notifications/notificationsSlice";
import { formatCurrency } from "../utils/currency";
// This file sets up a listener middleware for the Redux store to handle side effects related to itinerary and budget changes. It listens for specific actions and dispatches notifications when the budget is exceeded.
export const listenerMiddleware = createListenerMiddleware();

listenerMiddleware.startListening({
  matcher: isAnyOf(
    activityAdded,
    activityRemoved,
    itineraryUndone,
    itineraryRedone,
    budgetLimitUpdated,
    budgetReset
  ),
  effect: (_action, listenerApi) => {
    const previousState = listenerApi.getOriginalState();
    const currentState = listenerApi.getState();

    const wasOverBudget = selectIsOverBudget(previousState);
    const isNowOverBudget = selectIsOverBudget(currentState);

    if (!wasOverBudget && isNowOverBudget) {
      const spent = selectTotalSpentRwf(currentState);
      const limit = selectTotalBudgetRwf(currentState);
      const currency = selectCurrency(currentState);
      const overage = spent - limit;

      listenerApi.dispatch(
        toastAdded({
          title: "Budget exceeded",
          message: `Trip total (${formatCurrency(
            spent,
            currency
          )}) is ${formatCurrency(overage, currency)} above your limit.`,
          tone: "warning",
        })
      );
    }
  },
});
