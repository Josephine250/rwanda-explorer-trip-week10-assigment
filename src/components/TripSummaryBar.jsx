import { memo } from "react";
import { useSelector } from "react-redux";
import { AlertTriangle, CalendarDays, ClipboardCheck, Wallet } from "lucide-react";
import { selectTotalActivitiesCount } from "../features/itinerary/itinerarySlice";
import { selectBudgetSummary } from "../features/budget/budgetSlice";
import { selectCurrency } from "../features/preferences/preferencesSlice";
import { formatCurrency } from "../utils/currency";

const TripSummaryBar = memo(function TripSummaryBar({ onNavigate }) {
  const totalActivities = useSelector(selectTotalActivitiesCount);
  const {
    totalBudgetRwf,
    totalSpentRwf,
    isOverBudget,
    utilizationPercent,
  } = useSelector(selectBudgetSummary);
  const currency = useSelector(selectCurrency);

  return (
    <section
      aria-label="Current trip overview"
      className="mb-6 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="flex flex-wrap items-center gap-4 text-xs">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <span className="font-semibold text-stone-800 dark:text-stone-100">
            {totalActivities} {totalActivities === 1 ? "activity" : "activities"} planned
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Wallet className="h-4 w-4 text-emerald-600" aria-hidden="true" />
          <span className="text-stone-600 dark:text-stone-300">
            Spent{" "}
            <strong className="text-stone-900 dark:text-stone-100">
              {formatCurrency(totalSpentRwf, currency)}
            </strong>{" "}
            of {formatCurrency(totalBudgetRwf, currency)} ({utilizationPercent}%)
          </span>
        </div>

        {isOverBudget && (
          <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-0.5 font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
            <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            Over budget
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => onNavigate("itinerary")}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
        >
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          Manage Itinerary &amp; Budget
        </button>

        <button
          type="button"
          onClick={() => onNavigate("checkout")}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
        >
          <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Checkout
        </button>
      </div>
    </section>
  );
});

export default TripSummaryBar;
