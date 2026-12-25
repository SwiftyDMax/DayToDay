import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  addDays,
  getDayNumber,
  getDayShortLabel,
  getTodayISO,
  getWeekDaysISO,
  HEBREW_MONTHS,
  parseISODate,
} from '../utils/dates';

interface WeekStripProps {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  mealDates: Set<string>;
  workoutDates: Set<string>;
}

export function WeekStrip({
  selectedDate,
  onSelectDate,
  mealDates,
  workoutDates,
}: WeekStripProps) {
  const days = getWeekDaysISO(selectedDate);
  const today = getTodayISO();
  const refDate = parseISODate(selectedDate);
  const monthLabel = `${HEBREW_MONTHS[refDate.getMonth()]} ${refDate.getFullYear()}`;

  return (
    <div className="ios-card px-3 py-3">
      <div className="mb-2.5 flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => onSelectDate(addDays(selectedDate, -7))}
          aria-label="שבוע קודם"
          className="flex h-7 w-7 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
        >
          <ChevronRight size={16} />
        </button>
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            {monthLabel}
          </span>
          {selectedDate !== today && (
            <button
              type="button"
              onClick={() => onSelectDate(today)}
              className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
              style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--text-primary)' }}
            >
              להיום
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={() => onSelectDate(addDays(selectedDate, 7))}
          aria-label="שבוע הבא"
          className="flex h-7 w-7 items-center justify-center rounded-full"
          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
        >
          <ChevronLeft size={16} />
        </button>
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((iso) => {
          const isSelected = iso === selectedDate;
          const isToday = iso === today;
          const hasMeal = mealDates.has(iso);
          const hasWorkout = workoutDates.has(iso);

          return (
            <button
              key={iso}
              type="button"
              onClick={() => onSelectDate(iso)}
              className="flex flex-col items-center justify-center gap-1 rounded-2xl py-2"
              style={{
                backgroundColor: isSelected
                  ? 'var(--accent)'
                  : isToday
                    ? 'var(--accent-soft)'
                    : 'transparent',
                color: isSelected ? 'var(--accent-contrast)' : 'var(--text-primary)',
              }}
            >
              <span
                className="text-[11px] font-medium"
                style={{
                  color: isSelected
                    ? 'var(--accent-contrast)'
                    : 'var(--text-secondary)',
                  opacity: isSelected ? 0.8 : 1,
                }}
              >
                {getDayShortLabel(iso)}
              </span>
              <span className="text-[15px] font-semibold tabular-nums">
                {getDayNumber(iso)}
              </span>
              <div className="flex h-1.5 items-center gap-1">
                {hasMeal && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-contrast)' : 'var(--meal-dot)',
                      opacity: isSelected ? 0.9 : 1,
                    }}
                  />
                )}
                {hasWorkout && (
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{
                      backgroundColor: isSelected ? 'var(--accent-contrast)' : 'var(--workout-dot)',
                      opacity: isSelected ? 0.6 : 1,
                    }}
                  />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
