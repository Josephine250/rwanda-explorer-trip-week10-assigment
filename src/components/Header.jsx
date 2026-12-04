import { memo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Coins, Moon, Mountain, Sun } from "lucide-react";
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

  const navItems = [
    { id: "explore", label: "Explore" },
    { id: "itinerary", label: `Itinerary & Budget (${totalActivities})` },
    { id: "checkout", label: "Checkout" },
  ];
// Component for the application header, including branding, navigation, and user preferences
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur dark:border-stone-800 dark:bg-stone-900/95">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand */}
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

        {/* Topbar navigation links (text-only, no topbar nav icons) */}
        <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-1.5">
          {navItems.map((item) => {
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg px-3 py-1.5 text-sm font-semibold transition ${
                  isActive
                    ? "bg-emerald-600 text-white shadow-xs"
                    : "text-stone-700 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Preferences */}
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
      </div>
    </header>
  );
});

export default Header;
