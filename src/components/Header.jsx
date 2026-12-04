import { memo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  Coins,
  LogIn,
  LogOut,
  Moon,
  Mountain,
  Sun,
  UserCheck,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import {
  currencyChanged,
  selectCurrency,
  selectTheme,
  themeToggled,
} from "../features/preferences/preferencesSlice";

const Header = memo(function Header() {
  const dispatch = useDispatch();
  const theme = useSelector(selectTheme);
  const currency = useSelector(selectCurrency);
  const { user, isAuthenticated, login, logout } = useAuth();

  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [authError, setAuthError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    try {
      setAuthError("");
      login({ name: nameInput, email: emailInput });
      setNameInput("");
      setEmailInput("");
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Sign in failed.");
    }
  };

  return (
    <header className="border-b border-stone-200 bg-white/95 backdrop-blur dark:border-stone-800 dark:bg-stone-900/95">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
        {/* Brand + preferences */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
              <Mountain className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-stone-900 sm:text-xl dark:text-stone-100">
                Rwanda Explorer Trips
              </h1>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Curate your multi-day Rwanda adventure
              </p>
            </div>
          </div>

          {/* Preferences controls */}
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

        {/* Auth bar (Context) */}
        <div className="flex flex-col items-stretch sm:items-end">
          {isAuthenticated ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3 py-2 dark:border-emerald-900/60 dark:bg-emerald-950/40">
              <div className="flex items-center gap-2">
                <UserCheck
                  className="h-4 w-4 text-emerald-700 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <div className="text-xs">
                  <p className="font-bold text-stone-900 dark:text-stone-100">
                    {user.name}
                  </p>
                  <p className="text-stone-600 dark:text-stone-400">
                    {user.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-stone-800 transition hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                Log out
              </button>
            </div>
          ) : (
            <form
              onSubmit={handleLogin}
              className="flex flex-col gap-2 sm:flex-row sm:items-end"
            >
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-0.5 block text-[11px] font-medium text-stone-600 dark:text-stone-400"
                >
                  Traveller name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Eric Habimana"
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 sm:w-36 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-0.5 block text-[11px] font-medium text-stone-600 dark:text-stone-400"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="eric@example.rw"
                  className="w-full rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs text-stone-900 sm:w-44 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
              >
                <LogIn className="h-3.5 w-3.5" aria-hidden="true" />
                Sign in
              </button>
            </form>
          )}
          {authError && (
            <p
              role="alert"
              className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
            >
              {authError}
            </p>
          )}
        </div>
      </div>
    </header>
  );
});

export default Header;
