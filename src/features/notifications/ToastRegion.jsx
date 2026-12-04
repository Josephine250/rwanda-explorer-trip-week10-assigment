import { memo, useCallback, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AlertTriangle, X } from "lucide-react";
import { selectToasts, toastDismissed } from "./notificationsSlice";
// ToastRegion component displays toast notifications in a fixed position on the screen, allowing users to dismiss them manually or automatically after a timeout.
const ToastItem = memo(function ToastItem({ toast, onDismiss }) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onDismiss(toast.id);
    }, 6000);
    return () => window.clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      role="status"
      className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-amber-950 shadow-lg dark:border-amber-800 dark:bg-amber-950 dark:text-amber-100"
    >
      <AlertTriangle
        className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold">{toast.title}</p>
        <p className="mt-0.5 text-xs leading-relaxed">{toast.message}</p>
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label={`Dismiss notification: ${toast.title}`}
        className="rounded-md p-1 text-amber-700 hover:bg-amber-200/60 dark:text-amber-300 dark:hover:bg-amber-900"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
});

const ToastRegion = memo(function ToastRegion() {
  const dispatch = useDispatch();
  const toasts = useSelector(selectToasts);

  const handleDismiss = useCallback(
    (id) => {
      dispatch(toastDismissed(id));
    },
    [dispatch]
  );

  return (
    <div
      aria-live="polite"
      aria-atomic="false"
      className="pointer-events-none fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-2 sm:left-auto"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={handleDismiss} />
      ))}
    </div>
  );
});

export default ToastRegion;
