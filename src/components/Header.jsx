import { memo } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  CalendarDays,
  ClipboardCheck,
  Coins,
  Compass,
  LogIn,
  LogOut,
  Moon,
  Mountain,
  Sun,
  UserCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { selectTotalActivitiesCount } from "../features/itinerary/itinerarySlice";
import {
  currencyChanged,
  selectCurrency,
  selectTheme,
  themeToggled,
} from "../features/preferences/preferencesSlice";

const Header = memo(function Header({ currentPage, onNavigate }) {
  const dispatch = useDispatch();
  const theme = useSelector(selectTheme);
  const currency = useSelector(selectCurrency);
  const totalActivities = useSelector(selectTotalActivitiesCount);
  const { user, isAuthenticated, logout } = useAuth();

  const navItems = [
    { id: "explore", label: "Explore", icon: Compass },
    {
      id: "itinerary",
      label: `Itinerary & Budget (${totalActivities})`,
      icon: CalendarDays,
    },
    { id: "checkout", label: "Checkout", icon: ClipboardCheck },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur dark:border-stone-800 dark:bg-stone-900/95">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand */}
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate("explore")}
            className="flex items-center gap-2.5 text-left"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <Mountain className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-base font-extrabold tracking-tight text-stone-900 sm:text-lg dark:text-stone-100">
                Rwanda Explorer Trips
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Land of a Thousand Hills
              </p>
            </div>
          </button>

          {/* Mobile Sign-In / Sign-Out shortcut */}
          <div className="lg:hidden">
            {isAuthenticated ? (
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Log out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate("signin")}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Sign in
              </button>
            )}
          </div>
        </div>

        {/* Navigation tabs */}
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Preferences + Auth */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="flex items-center rounded-lg border border-stone-300 bg-stone-50 p-0.5 dark:border-stone-700 dark:bg-stone-800">
              <Coins
                className="ml-2 h-3.5 w-3.5 text-stone-500 dark:text-stone-400"
                aria-hidden="true"
              />
              <label htmlFor="currency-select" className="sr-only">
                Display currency
              </label>
              <select
                id="currency-select"
                value={currency}
                onChange={(e) => dispatch(currencyChanged(e.target.value))}
                className="bg-transparent px-2 py-1 text-xs font-semibold text-stone-800 dark:text-stone-100"
                title="1 USD = 1,350 RWF (demo rate)"
              >
                <option value="RWF" className="dark:bg-stone-900">
                  RWF
                </option>
                <option value="USD" className="dark:bg-stone-900">
                  USD
                </option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => dispatch(themeToggled())}
              aria-pressed={theme === "dark"}
              aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-700 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
                  Light
                </>
              ) : (
                <>
                  <Moon className="h-3.5 w-3.5 text-stone-600" aria-hidden="true" />
                  Dark
                </>
              )}
            </button>
          </div>

          <div className="hidden lg:block">
            {isAuthenticated ? (
              <div className="flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-1.5 dark:border-emerald-900/60 dark:bg-emerald-950/40">
                <UserCheck
                  className="h-4 w-4 text-emerald-700 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <div className="text-xs leading-tight">
                  <p className="font-bold text-stone-900 dark:text-stone-100">
                    {user.name}
                  </p>
                  <p className="text-[11px] text-stone-600 dark:text-stone-400">
                    {user.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="ml-1 inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
                >
                  <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                  Log out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate("signin")}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Sign in
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
});

export default Header;
