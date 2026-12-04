import { useState } from "react";
import { ArrowLeft, LogIn, Mountain, ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function SignInPage({ onSuccess, onCancel }) {
  const { login, user, isAuthenticated } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    try {
      setError("");
      login({ name, email });
      onSuccess?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sign in.");
    }
  };

  return (
    <section
      aria-labelledby="signin-heading"
      className="mx-auto max-w-4xl overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-xl dark:border-stone-800 dark:bg-stone-900"
    >
      <div className="grid grid-cols-1 md:grid-cols-2">
        {/* Visual Rwanda showcase column */}
        <div className="relative min-h-[220px] bg-emerald-950 text-white md:min-h-[460px]">
          <img
            src="/images/kigali.jpg"
            alt="Kigali skyline at golden hour"
            className="absolute inset-0 h-full w-full object-cover opacity-75"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-stone-950/90 via-stone-950/40 to-transparent" />
          <div className="relative flex h-full flex-col justify-between p-6 sm:p-8">
            <div className="inline-flex w-fit items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur">
              <Mountain className="h-4 w-4 text-emerald-300" aria-hidden="true" />
              Rwanda Explorer Trips
            </div>

            <div>
              <h2 className="text-2xl font-extrabold tracking-tight">
                Welcome, Explorer
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-stone-200">
                Sign in with your traveller name and email to personalize your
                Kigali, Musanze, Lake Kivu, Nyungwe, and Akagera itinerary.
              </p>
              <div className="mt-4 flex items-center gap-2 text-xs text-emerald-200">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
                Demo session only — signing out resets your trip &amp; booking.
              </div>
            </div>
          </div>
        </div>

        {/* Sign-in form column */}
        <div className="flex flex-col justify-center p-6 sm:p-8">
          <button
            type="button"
            onClick={onCancel}
            className="mb-6 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-stone-600 transition hover:text-emerald-700 dark:text-stone-400 dark:hover:text-emerald-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            Back to destinations
          </button>

          <h1
            id="signin-heading"
            className="text-2xl font-bold text-stone-900 dark:text-stone-100"
          >
            {isAuthenticated ? "Account Signed In" : "Sign in to your trip"}
          </h1>
          <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
            {isAuthenticated
              ? `Currently signed in as ${user.name} (${user.email}).`
              : "Enter your details below to unlock personalized checkout pre-fill."}
          </p>

          {!isAuthenticated ? (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="signin-name"
                  className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
                >
                  Full name *
                </label>
                <input
                  id="signin-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Eric Habimana"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                />
              </div>

              <div>
                <label
                  htmlFor="signin-email"
                  className="mb-1.5 block text-xs font-semibold text-stone-700 dark:text-stone-300"
                >
                  Email address *
                </label>
                <input
                  id="signin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="eric@example.rw"
                  className="w-full rounded-xl border border-stone-300 bg-white px-3.5 py-2.5 text-sm text-stone-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100"
                />
              </div>

              {error && (
                <p
                  role="alert"
                  className="text-xs font-medium text-red-600 dark:text-red-400"
                >
                  {error}
                </p>
              )}

              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Sign in &amp; Explore Rwanda
              </button>
            </form>
          ) : (
            <button
              type="button"
              onClick={onSuccess}
              className="mt-6 w-full rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              Continue to Explore
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
