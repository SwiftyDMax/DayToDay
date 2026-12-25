import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Dumbbell,
  Footprints,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import {
  ENERGY_OPTIONS,
  WORKOUT_TYPE_LABELS,
  type DailyCheckIn,
  type MealEntry,
  type WorkoutEntry,
} from '../types';
import {
  formatDuration,
  formatHebrewDate,
  formatPace,
  getDayNumber,
  getMonthGrid,
  getTodayISO,
  HEBREW_DAYS_SHORT,
  HEBREW_MONTHS,
  parseISODate,
} from '../utils/dates';

interface HistoryViewProps {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  meals: MealEntry[];
  workouts: WorkoutEntry[];
  checkIns: Record<string, DailyCheckIn>;
  mealDates: Set<string>;
  workoutDates: Set<string>;
  onAddMealForDate: (iso: string) => void;
  onEditMeal: (meal: MealEntry) => void;
  onDuplicateMealToToday: (meal: MealEntry) => void;
  onEditWorkout: (workout: WorkoutEntry) => void;
}

export function HistoryView({
  selectedDate,
  onSelectDate,
  meals,
  workouts,
  checkIns,
  mealDates,
  workoutDates,
  onAddMealForDate,
  onEditMeal,
  onDuplicateMealToToday,
  onEditWorkout,
}: HistoryViewProps) {
  const initialDate = parseISODate(selectedDate);
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  const today = getTodayISO();
  const grid = useMemo(() => getMonthGrid(viewYear, viewMonth), [viewYear, viewMonth]);

  const dayMeals = useMemo(
    () =>
      meals
        .filter((m) => m.date === selectedDate)
        .sort((a, b) => a.time.localeCompare(b.time)),
    [meals, selectedDate]
  );

  const dayWorkouts = useMemo(
    () => workouts.filter((w) => w.date === selectedDate),
    [workouts, selectedDate]
  );

  const dayCheckIn = checkIns[selectedDate];
  const dayEnergyOption = dayCheckIn
    ? ENERGY_OPTIONS.find((o) => o.level === dayCheckIn.energy)
    : undefined;

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <div className="space-y-4 px-4 pt-5 pb-4">
      <header className="px-1">
        <p className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
          ימים קודמים
        </p>
        <h1 className="text-[30px] leading-tight font-bold tracking-tight">היסטוריה</h1>
      </header>

      {/* Monthly Calendar */}
      <div className="ios-card p-4">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            onClick={goPrevMonth}
            aria-label="חודש קודם"
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
          >
            <ChevronRight size={17} />
          </button>
          <span className="text-[16px] font-semibold">
            {HEBREW_MONTHS[viewMonth]} {viewYear}
          </span>
          <button
            type="button"
            onClick={goNextMonth}
            aria-label="חודש הבא"
            className="flex h-8 w-8 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
          >
            <ChevronLeft size={17} />
          </button>
        </div>

        <div className="mb-2 grid grid-cols-7 text-center">
          {HEBREW_DAYS_SHORT.map((label) => (
            <span
              key={label}
              className="text-[11px] font-medium"
              style={{ color: 'var(--text-tertiary)' }}
            >
              {label}
            </span>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-y-1.5 text-center">
          {grid.map((iso, idx) => {
            if (!iso) return <div key={`empty-${idx}`} />;
            const isSelected = iso === selectedDate;
            const isToday = iso === today;
            const hasMeal = mealDates.has(iso);
            const hasWorkout = workoutDates.has(iso);

            return (
              <button
                key={iso}
                type="button"
                onClick={() => onSelectDate(iso)}
                className="mx-auto flex h-10 w-10 flex-col items-center justify-center gap-0.5 rounded-full"
                style={{
                  backgroundColor: isSelected
                    ? 'var(--accent)'
                    : isToday
                      ? 'var(--accent-soft)'
                      : 'transparent',
                  color: isSelected ? 'var(--accent-contrast)' : 'var(--text-primary)',
                }}
              >
                <span className="text-[14px] font-medium tabular-nums leading-none">
                  {getDayNumber(iso)}
                </span>
                <div className="flex h-1.5 items-center gap-0.5">
                  {hasMeal && (
                    <span
                      className="h-1 w-1 rounded-full"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--accent-contrast)'
                          : 'var(--meal-dot)',
                      }}
                    />
                  )}
                  {hasWorkout && (
                    <span
                      className="h-1 w-1 rounded-full"
                      style={{
                        backgroundColor: isSelected
                          ? 'var(--accent-contrast)'
                          : 'var(--workout-dot)',
                        opacity: isSelected ? 0.65 : 1,
                      }}
                    />
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div
          className="mt-4 flex items-center justify-center gap-4 border-t pt-3 text-[12px]"
          style={{ borderColor: 'var(--border-subtle)', color: 'var(--text-secondary)' }}
        >
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--meal-dot)' }} />
            ארוחות
          </span>
          <span className="flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: 'var(--workout-dot)' }}
            />
            אימון
          </span>
        </div>
      </div>

      {/* Selected Day Summary */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <h2 className="text-[16px] font-semibold">{formatHebrewDate(selectedDate)}</h2>
            {dayEnergyOption && (
              <span
                className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
              >
                {dayEnergyOption.emoji} {dayEnergyOption.label}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={() => onAddMealForDate(selectedDate)}
            className="flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-medium"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
          >
            <Plus size={13} />
            הוספת ארוחה
          </button>
        </div>

        {dayMeals.length === 0 && dayWorkouts.length === 0 ? (
          <div className="ios-card px-4 py-8 text-center">
            <p className="text-[14px] font-medium">אין תיעוד ליום הזה</p>
            <p className="mt-1 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              בחרי יום אחר עם נקודה צבעונית או הוסיפי ארוחה ליום זה.
            </p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {dayMeals.length > 0 && (
              <div className="ios-card divide-y overflow-hidden">
                {dayMeals.map((meal) => (
                  <div
                    key={meal.id}
                    className="flex items-center justify-between gap-2 px-4 py-3"
                    style={{ borderColor: 'var(--border-subtle)' }}
                  >
                    <button
                      type="button"
                      onClick={() => onEditMeal(meal)}
                      className="flex min-w-0 flex-1 items-center gap-3 text-right"
                    >
                      <span
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full"
                        style={{ backgroundColor: 'var(--meal-soft)', color: 'var(--meal-dot)' }}
                      >
                        <Utensils size={14} />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[14px] font-semibold">{meal.food}</p>
                        <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                          {meal.amount} • {meal.category}
                        </p>
                      </div>
                    </button>
                    <div className="flex shrink-0 items-center gap-2">
                      <span
                        className="flex items-center gap-1 text-[12px] tabular-nums"
                        style={{ color: 'var(--text-tertiary)' }}
                      >
                        <Clock size={12} />
                        {meal.time}
                      </span>
                      {selectedDate !== today && (
                        <button
                          type="button"
                          onClick={() => onDuplicateMealToToday(meal)}
                          aria-label="שכפל ארוחה להיום"
                          title="שכפל להיום"
                          className="flex h-7 w-7 items-center justify-center rounded-full"
                          style={{
                            backgroundColor: 'var(--bg-subtle)',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          <Copy size={13} />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {dayWorkouts.map((workout) => (
              <button
                key={workout.id}
                type="button"
                onClick={() => onEditWorkout(workout)}
                className="ios-card flex w-full items-center gap-3 p-3.5 text-right"
              >
                <span
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                  style={{
                    backgroundColor:
                      workout.type === 'run' ? 'var(--run-soft)' : 'var(--workout-soft)',
                    color: workout.type === 'run' ? 'var(--run-dot)' : 'var(--workout-dot)',
                  }}
                >
                  {workout.type === 'run' ? (
                    <Footprints size={16} />
                  ) : workout.type === 'gym' ? (
                    <Dumbbell size={16} />
                  ) : (
                    <Sparkles size={16} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[14px] font-semibold">
                    {WORKOUT_TYPE_LABELS[workout.type]}
                    {workout.gymSplit ? ` • ${workout.gymSplit}` : ''}
                  </p>
                  <p className="text-[12px] tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                    {formatDuration(workout.durationMinutes, workout.durationSeconds)}
                    {workout.distanceKm ? ` • ${workout.distanceKm} ק"מ` : ''}
                    {workout.paceMinPerKm
                      ? ` • ${formatPace(workout.paceMinPerKm)} דק׳/ק"מ`
                      : ''}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
