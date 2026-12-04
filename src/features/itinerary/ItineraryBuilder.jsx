import { memo, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CalendarDays, Plus, Redo2, Undo2 } from "lucide-react";
import {
  activityMovedToDay,
  activityNoteUpdated,
  activityRemoved,
  dayAdded,
  dayReordered,
  itineraryRedone,
  itineraryUndone,
  selectActivitiesGroupedByDay,
  selectCanRedoItinerary,
  selectCanUndoItinerary,
  selectItineraryDays,
  selectTotalActivitiesCount,
  selectTotalDurationHours,
} from "./itinerarySlice";
import { selectCurrency } from "../preferences/preferencesSlice";
import DayColumn from "./DayColumn";

const ItineraryBuilder = memo(function ItineraryBuilder() {
  const dispatch = useDispatch();
  const days = useSelector(selectItineraryDays);
  const groupedActivities = useSelector(selectActivitiesGroupedByDay);
  const totalActivities = useSelector(selectTotalActivitiesCount);
  const totalHours = useSelector(selectTotalDurationHours);
  const canUndo = useSelector(selectCanUndoItinerary);
  const canRedo = useSelector(selectCanRedoItinerary);
  const currency = useSelector(selectCurrency);

  const handleReorder = useCallback(
    (activityId, direction) => {
      dispatch(dayReordered({ activityId, direction }));
    },
    [dispatch]
  );

  const handleMoveToDay = useCallback(
    (activityId, targetDayId) => {
      dispatch(activityMovedToDay({ activityId, targetDayId }));
    },
    [dispatch]
  );

  const handleRemove = useCallback(
    (activityId) => {
      dispatch(activityRemoved(activityId));
    },
    [dispatch]
  );

  const handleUpdateNote = useCallback(
    (activityId, note) => {
      dispatch(activityNoteUpdated({ activityId, note }));
    },
    [dispatch]
  );
// Component for building the trip itinerary
  return (
    <section
      aria-labelledby="itinerary-heading"
      className="rounded-2xl border border-stone-200 bg-white/80 p-4 shadow-sm sm:p-5 dark:border-stone-800 dark:bg-stone-900/70"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2
            id="itinerary-heading"
            className="flex items-center gap-2 text-lg font-bold text-stone-900 dark:text-stone-100"
          >
            <CalendarDays
              className="h-5 w-5 text-emerald-600"
              aria-hidden="true"
            />
            Trip Itinerary
          </h2>
          <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
            {totalActivities} {totalActivities === 1 ? "activity" : "activities"}{" "}
            • {totalHours}h total duration
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={!canUndo}
            onClick={() => dispatch(itineraryUndone())}
            aria-label="Undo last itinerary change"
            title="Undo"
            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            Undo
          </button>

          <button
            type="button"
            disabled={!canRedo}
            onClick={() => dispatch(itineraryRedone())}
            aria-label="Redo itinerary change"
            title="Redo"
            className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
          >
            <Redo2 className="h-3.5 w-3.5" aria-hidden="true" />
            Redo
          </button>

          <button
            type="button"
            onClick={() => dispatch(dayAdded())}
            className="inline-flex items-center gap-1 rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-medium text-white transition hover:bg-stone-800 dark:bg-emerald-600 dark:hover:bg-emerald-700"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Add Day
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {days.map((day) => (
          <DayColumn
            key={day.id}
            day={day}
            activities={groupedActivities[day.id] ?? []}
            days={days}
            currency={currency}
            onReorder={handleReorder}
            onMoveToDay={handleMoveToDay}
            onRemove={handleRemove}
            onUpdateNote={handleUpdateNote}
          />
        ))}
      </div>
    </section>
  );
});

export default ItineraryBuilder;
