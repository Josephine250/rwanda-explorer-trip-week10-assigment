import { useEffect } from "react";
import { useSelector } from "react-redux";
import Header from "./components/Header";
import TripWorkspace from "./components/TripWorkspace";
import ToastRegion from "./features/notifications/ToastRegion";
import SignInPage from "./pages/SignInPage";
import { selectTheme } from "./features/preferences/preferencesSlice";
import { useAppRoute } from "./hooks/useAppRoute";

export default function App() {
  const theme = useSelector(selectTheme);
  const { page, navigate } = useAppRoute();
// Apply the selected theme to the document's root element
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

      <Header currentPage={page} onNavigate={navigate} />

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {page === "signin" ? (
          <SignInPage
            onSuccess={() => navigate("explore")}
            onCancel={() => navigate("explore")}
          />
        ) : (
          <TripWorkspace currentPage={page} onNavigate={navigate} />
        )}
      </main>

      <ToastRegion />
    </div>
  );
}
