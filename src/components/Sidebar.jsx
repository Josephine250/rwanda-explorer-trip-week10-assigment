import { memo } from "react";
import { useSelector } from "react-redux";
import {AlertTriangle,CalendarDays,ClipboardCheck,Filter,LogIn,LogOut,RotateCcw,Search,UserCheck,Wallet,X,} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { selectTotalActivitiesCount } from "../features/itinerary/itinerarySlice";
import { selectBudgetSummary } from "../features/budget/budgetSlice";
import { selectCurrency } from "../features/preferences/preferencesSlice";
import { formatCurrency } from "../utils/currency";

const SidebarAuthSection = memo(function SidebarAuthSection({ onOpenSignIn }) {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50 p-2.5 dark:border-stone-800 dark:bg-stone-950/60">
      <h2 className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
        Account
      </h2>

      {isAuthenticated ? (
        <div className="mt-2 space-y-2">
          <div className="flex items-start gap-1.5 rounded-lg bg-emerald-50 p-2 dark:bg-emerald-950/40">
            <UserCheck
              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400"
              aria-hidden="true"
            />
            <div className="min-w-0 text-[11px]">
              <p className="truncate font-bold text-stone-900 dark:text-stone-100">
                {user.name}
              </p>
              <p className="truncate text-stone-600 dark:text-stone-400">
                {user.email}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            Log out
          </button>
        </div>
      ) : (
        <div className="mt-2">
          <button
            type="button"
            onClick={onOpenSignIn}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
          >
            <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
            Sign in
          </button>
        </div>
      )}
    </div>
  );
});
// Component for displaying trip actions in the sidebar (itinerary, budget, checkout)
const SidebarTripActions = memo(function SidebarTripActions({
  currentPage,
  onNavigate,
}) {
  const totalActivities = useSelector(selectTotalActivitiesCount);
  const { totalBudgetRwf, totalSpentRwf, isOverBudget, utilizationPercent } =
    useSelector(selectBudgetSummary);
  const currency = useSelector(selectCurrency);

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-2.5 dark:border-stone-800 dark:bg-stone-950/60">
      <h2 className="text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
        Trip &amp; Checkout
      </h2>

      <div className="mt-2 space-y-1.5 text-[11px]">
        <div className="flex items-center justify-between text-stone-700 dark:text-stone-300">
          <span className="inline-flex items-center gap-1">
            <CalendarDays className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Activities
          </span>
          <strong className="text-stone-900 dark:text-stone-100">
            {totalActivities}
          </strong>
        </div>

        <div className="flex items-center justify-between text-stone-700 dark:text-stone-300">
          <span className="inline-flex items-center gap-1">
            <Wallet className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
            Spent
          </span>
          <strong className="text-stone-900 dark:text-stone-100">
            {formatCurrency(totalSpentRwf, currency)}
          </strong>
        </div>

        <p className="text-[10px] text-stone-500 dark:text-stone-400">
          Limit: {formatCurrency(totalBudgetRwf, currency)} ({utilizationPercent}%)
        </p>

        {isOverBudget && (
          <div className="flex items-center gap-1 rounded-md bg-red-100 px-2 py-1 text-[11px] font-semibold text-red-700 dark:bg-red-950/60 dark:text-red-300">
            <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
            Over budget
          </div>
        )}
      </div>

      <div className="mt-2.5 space-y-1.5">
        <button
          type="button"
          onClick={() => onNavigate("itinerary")}
          className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
            currentPage === "itinerary"
              ? "border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-950/50 dark:text-emerald-200"
              : "border-stone-300 bg-white text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
          }`}
        >
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          Itinerary &amp; Budget
        </button>

        <button
          type="button"
          onClick={() => onNavigate("checkout")}
          className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
        >
          <ClipboardCheck className="h-3.5 w-3.5" aria-hidden="true" />
          Checkout
        </button>
      </div>
    </div>
  );
});

const Sidebar = memo(function Sidebar({
  searchTerm,
  onSearchChange,
  region,
  type,
  regions,
  types,
  onRegionChange,
  onTypeChange,
  onResetFilters,
  currentPage,
  onNavigate,
}) {
  const handleSearchInput = (value) => {
    onSearchChange(value);
    if (currentPage !== "explore") {
      onNavigate("explore");
    }
  };

  const handleRegionSelect = (value) => {
    onRegionChange(value);
    if (currentPage !== "explore") {
      onNavigate("explore");
    }
  };

  const handleTypeSelect = (value) => {
    onTypeChange(value);
    if (currentPage !== "explore") {
      onNavigate("explore");
    }
  };

  const hasActiveFilters =
    Boolean(searchTerm.trim()) || region !== "all" || type !== "all";

  return (
    <aside
      aria-label="Search, filters, checkout, and account sidebar"
      className="space-y-3 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm dark:border-stone-800 dark:bg-stone-900"
    >
      {/* Search & Filters */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400">
            <Filter className="h-3 w-3 text-emerald-600" aria-hidden="true" />
            Search &amp; Filters
          </h2>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              Reset
            </button>
          )}
        </div>

        <div>
          <label
            htmlFor="destination-search"
            className="mb-1 block text-[11px] font-medium text-stone-700 dark:text-stone-300"
          >
            Search
          </label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-stone-400"
              aria-hidden="true"
            />
            <input
              id="destination-search"
              type="search"
              value={searchTerm}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="Kigali, Kivu..."
              className="w-full rounded-lg border border-stone-300 bg-white py-1.5 pr-7 pl-8 text-xs text-stone-900 placeholder:text-stone-400 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search query"
                className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded p-0.5 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor="region-filter"
            className="mb-1 block text-[11px] font-medium text-stone-700 dark:text-stone-300"
          >
            Region
          </label>
          <select
            id="region-filter"
            value={region}
            onChange={(e) => handleRegionSelect(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
          >
            {regions.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All regions" : item}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="type-filter"
            className="mb-1 block text-[11px] font-medium text-stone-700 dark:text-stone-300"
          >
            Activity type
          </label>
          <select
            id="type-filter"
            value={type}
            onChange={(e) => handleTypeSelect(e.target.value)}
            className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
          >
            {types.map((item) => (
              <option key={item} value={item}>
                {item === "all" ? "All types" : item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <SidebarTripActions currentPage={currentPage} onNavigate={onNavigate} />
      <SidebarAuthSection onOpenSignIn={() => onNavigate("signin")} />
    </aside>
  );
});

export default Sidebar;
