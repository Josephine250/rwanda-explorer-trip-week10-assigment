import { memo, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AlertTriangle, RotateCcw, Wallet } from "lucide-react";
import {budgetLimitUpdated,budgetReset,selectBudgetSummary,} from "./budgetSlice";

import { selectCurrency } from "../preferences/preferencesSlice";
import { formatCurrency } from "../../utils/currency";
// Component for displaying and managing the trip budget
const BudgetPanel = memo(function BudgetPanel() {
  const dispatch = useDispatch();
  const {
    totalBudgetRwf,
    totalSpentRwf,
    remainingBudgetRwf,
    isOverBudget,
    utilizationPercent,
    overageRwf,
  } = useSelector(selectBudgetSummary);
  const currency = useSelector(selectCurrency);

  const [budgetInput, setBudgetInput] = useState(String(totalBudgetRwf));

  useEffect(() => {
    setBudgetInput(String(totalBudgetRwf));
  }, [totalBudgetRwf]);

  const handleBudgetSubmit = (e) => {
    e.preventDefault();
    const numeric = Number(budgetInput);
    if (!Number.isFinite(numeric) || numeric < 0) return;
    dispatch(budgetLimitUpdated(numeric));
  };

  const progressWidth = Math.min(100, Math.max(0, utilizationPercent));

  return (
    <section
      aria-labelledby="budget-heading"
      className="rounded-2xl border border-stone-200 bg-white/80 p-4 shadow-sm sm:p-5 dark:border-stone-800 dark:bg-stone-900/70"
    >
      <div className="flex items-center justify-between gap-2">
        <h2
          id="budget-heading"
          className="flex items-center gap-2 text-lg font-bold text-stone-900 dark:text-stone-100"
        >
          <Wallet className="h-5 w-5 text-emerald-600" aria-hidden="true" />
          Trip Budget
        </h2>
        <button
          type="button"
          onClick={() => dispatch(budgetReset())}
          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 px-2.5 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          Reset
        </button>
      </div>

      <form onSubmit={handleBudgetSubmit} className="mt-3">
        <label
          htmlFor="budget-limit-input"
          className="mb-1 block text-xs font-medium text-stone-700 dark:text-stone-300"
        >
          Total budget limit (RWF)
        </label>
        <div className="flex gap-2">
          <input
            id="budget-limit-input"
            type="number"
            min="0"
            step="5000"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            className="min-w-0 flex-1 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
          />
          <button
            type="submit"
            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            Set Budget
          </button>
        </div>
      </form>

      {/* Progress bar */}
      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="font-medium text-stone-600 dark:text-stone-400">
            Utilization
          </span>
          <span
            className={`font-bold ${
              isOverBudget
                ? "text-red-600 dark:text-red-400"
                : "text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {utilizationPercent}%
          </span>
        </div>
        <div
          role="progressbar"
          aria-label="Trip budget utilization"
          aria-valuenow={Math.min(100, utilizationPercent)}
          aria-valuemin={0}
          aria-valuemax={100}
          className="h-3 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800"
        >
          <div
            className={`h-full transition-all duration-300 ${
              isOverBudget
                ? "bg-red-500"
                : utilizationPercent >= 80
                  ? "bg-amber-500"
                  : "bg-emerald-600"
            }`}
            style={{ width: `${progressWidth}%` }}
          />
        </div>
      </div>

      {/* Totals grid */}
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-lg bg-stone-50 p-2 dark:bg-stone-800/70">
          <dt className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
            Budget
          </dt>
          <dd className="mt-0.5 text-xs font-bold text-stone-900 sm:text-sm dark:text-stone-100">
            {formatCurrency(totalBudgetRwf, currency)}
          </dd>
        </div>
        <div className="rounded-lg bg-stone-50 p-2 dark:bg-stone-800/70">
          <dt className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
            Spent
          </dt>
          <dd className="mt-0.5 text-xs font-bold text-stone-900 sm:text-sm dark:text-stone-100">
            {formatCurrency(totalSpentRwf, currency)}
          </dd>
        </div>
        <div className="rounded-lg bg-stone-50 p-2 dark:bg-stone-800/70">
          <dt className="text-[11px] font-medium text-stone-500 dark:text-stone-400">
            Remaining
          </dt>
          <dd
            className={`mt-0.5 text-xs font-bold sm:text-sm ${
              isOverBudget
                ? "text-red-600 dark:text-red-400"
                : "text-emerald-700 dark:text-emerald-400"
            }`}
          >
            {formatCurrency(remainingBudgetRwf, currency)}
          </dd>
        </div>
      </dl>

      {isOverBudget && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-200"
        >
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <div>
            <p className="font-semibold">Over budget warning</p>
            <p className="mt-0.5">
              Your planned activities exceed your limit by{" "}
              <strong>{formatCurrency(overageRwf, currency)}</strong>. Remove an
              activity or raise your budget.
            </p>
          </div>
        </div>
      )}
    </section>
  );
});

export default BudgetPanel;
