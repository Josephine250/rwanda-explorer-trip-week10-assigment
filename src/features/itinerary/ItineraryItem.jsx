import { memo, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, StickyNote, Trash2 } from "lucide-react";
import { formatCurrency } from "../../utils/currency";
// Component for displaying a single itinerary item, including its details, move options, and note editing
const ItineraryItem = memo(function ItineraryItem({
  activity,
  dayLabel,
  days,
  currency,
  isFirst,
  isLast,
  onReorder,
  onMoveToDay,
  onRemove,
  onUpdateNote,
}) {
  const [draftNote, setDraftNote] = useState(activity.note ?? "");
  const [noteSaved, setNoteSaved] = useState(false);

  useEffect(() => {
    setDraftNote(activity.note ?? "");
  }, [activity.note]);

  const hasUnsavedNote = draftNote !== (activity.note ?? "");

  const handleSaveNote = () => {
    if (!hasUnsavedNote) return;
    onUpdateNote(activity.id, draftNote);
    setNoteSaved(true);
    window.setTimeout(() => setNoteSaved(false), 1200);
  };

  const moveSelectId = `move-day-${activity.id}`;
  const noteInputId = `note-input-${activity.id}`;

  return (
    <li className="rounded-xl border border-stone-200 bg-white p-3 shadow-xs dark:border-stone-700 dark:bg-stone-800/80">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-stone-900 dark:text-stone-100">
            {activity.title}
          </p>
          <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
            {activity.location} • {activity.durationHours}h •{" "}
            <span className="font-semibold text-emerald-700 dark:text-emerald-400">
              {formatCurrency(activity.costRwf, currency)}
            </span>
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => onReorder(activity.id, "up")}
            aria-label={`Move ${activity.title} up in ${dayLabel}`}
            title="Move up"
            className="rounded-md border border-stone-200 p-1.5 text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            disabled={isLast}
            onClick={() => onReorder(activity.id, "down")}
            aria-label={`Move ${activity.title} down in ${dayLabel}`}
            title="Move down"
            className="rounded-md border border-stone-200 p-1.5 text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onRemove(activity.id)}
            aria-label={`Remove ${activity.title} from ${dayLabel}`}
            title="Remove activity"
            className="rounded-md border border-red-200 p-1.5 text-red-600 transition hover:bg-red-50 dark:border-red-900/50 dark:text-red-400 dark:hover:bg-red-950/60"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="mt-2.5 flex flex-wrap items-center gap-2">
        <label
          htmlFor={moveSelectId}
          className="text-xs font-medium text-stone-600 dark:text-stone-300"
        >
          Move to:
        </label>
        <select
          id={moveSelectId}
          value={activity.dayId}
          onChange={(e) => onMoveToDay(activity.id, e.target.value)}
          className="rounded-md border border-stone-300 bg-white px-2 py-1 text-xs text-stone-800 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100"
        >
          {days.map((day) => (
            <option key={day.id} value={day.id}>
              {day.label}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2.5">
        <label
          htmlFor={noteInputId}
          className="mb-1 flex items-center gap-1 text-xs font-medium text-stone-600 dark:text-stone-300"
        >
          <StickyNote className="h-3 w-3" aria-hidden="true" />
          Trip notes
        </label>
        <div className="flex gap-1.5">
          <input
            id={noteInputId}
            type="text"
            value={draftNote}
            onChange={(e) => setDraftNote(e.target.value)}
            onBlur={handleSaveNote}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleSaveNote();
              }
            }}
            placeholder="Pickup time, gear reminder..."
            className="min-w-0 flex-1 rounded-md border border-stone-300 bg-stone-50 px-2.5 py-1 text-xs text-stone-900 placeholder:text-stone-400 dark:border-stone-600 dark:bg-stone-900 dark:text-stone-100"
          />
          <button
            type="button"
            onClick={handleSaveNote}
            disabled={!hasUnsavedNote}
            aria-label={`Save note for ${activity.title}`}
            className="inline-flex items-center gap-1 rounded-md border border-stone-300 bg-white px-2 py-1 text-xs font-medium text-stone-700 transition hover:bg-stone-100 disabled:opacity-40 dark:border-stone-600 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <Check className="h-3 w-3" aria-hidden="true" />
            {noteSaved ? "Saved" : "Save"}
          </button>
        </div>
      </div>
    </li>
  );
});

export default ItineraryItem;
