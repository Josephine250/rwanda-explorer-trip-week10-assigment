import { useEffect } from "react";
import { useSelector } from "react-redux";
import Header from "./components/Header";
import BrowseDestinations from "./features/destinations/BrowseDestinations";
import ItineraryBuilder from "./features/itinerary/ItineraryBuilder";
import BudgetPanel from "./features/budget/BudgetPanel";
import CheckoutFlow from "./features/booking/CheckoutFlow";
import ToastRegion from "./features/notifications/ToastRegion";
import { selectTheme } from "./features/preferences/preferencesSlice";

export default function App() {
  const theme = useSelector(selectTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 transition-colors dark:bg-stone-950 dark:text-stone-100">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-emerald-600 focus:px-3 focus:py-2 focus:text-xs focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      <Header />

      <main
        id="main-content"
        className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <BrowseDestinations />
        </div>

        <aside className="space-y-6 lg:col-span-5" aria-label="Trip planning workspace">
          <BudgetPanel />
          <ItineraryBuilder />
          <CheckoutFlow />
        </aside>
      </main>

      <ToastRegion />
    </div>
  );
}
