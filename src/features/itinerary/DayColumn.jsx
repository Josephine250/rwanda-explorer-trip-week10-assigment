import { memo } from "react";
import { formatCurrency } from "../../utils/currency";
import ItineraryItem from "./ItineraryItem";
// Component for displaying a single day's itinerary, including its activities and subtotal cost
const DayColumn = memo(function DayColumn({
  day,
  activities,
  days,
  currency,
  onReorder,
  onMoveToDay,
  onRemove,
  onUpdateNote,
}) {
  const daySubtotalRwf = activities.reduce(
    (sum, item) => sum + (Number(item.costRwf) || 0),
    0
  );

  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-3.5 dark:border-stone-800 dark:bg-stone-950/60">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-stone-900 dark:text-stone-100">
            {day.label}
          </h3>
          <p className="text-xs text-stone-500 dark:text-stone-400">
            {activities.length}{" "}
            {activities.length === 1 ? "activity" : "activities"}
          </p>
        </div>
        <span className="rounded-md bg-white px-2 py-1 text-xs font-semibold text-stone-700 shadow-2xs dark:bg-stone-800 dark:text-stone-200">
          {formatCurrency(daySubtotalRwf, currency)}
        </span>
      </div>

      {activities.length === 0 ? (
        <p className="rounded-lg border border-dashed border-stone-300 px-3 py-4 text-center text-xs text-stone-500 dark:border-stone-700 dark:text-stone-400">
          No activities planned for {day.label} yet. Add one from the
          destinations list.
        </p>
      ) : (
        <ul className="space-y-2.5">
          {activities.map((activity, index) => (
            <ItineraryItem
              key={activity.id}
              activity={activity}
              dayLabel={day.label}
              days={days}
              currency={currency}
              isFirst={index === 0}
              isLast={index === activities.length - 1}
              onReorder={onReorder}
              onMoveToDay={onMoveToDay}
              onRemove={onRemove}
              onUpdateNote={onUpdateNote}
            />
          ))}
        </ul>
      )}
    </div>
  );
});

export default DayColumn;
