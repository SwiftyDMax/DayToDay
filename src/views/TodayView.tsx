import { useMemo } from 'react';
import {
  Clock,
  Copy,
  Dumbbell,
  Footprints,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { InstallBanner } from '../components/InstallBanner';
import { WeekStrip } from '../components/WeekStrip';
import {
  ENERGY_OPTIONS,
  WORKOUT_TYPE_LABELS,
  type DailyCheckIn,
  type EnergyLevel,
  type MealEntry,
  type WorkoutEntry,
} from '../types';
import {
  formatDuration,
  formatHebrewDate,
  formatHebrewHeader,
  formatPace,
  getGreeting,
  getTodayISO,
} from '../utils/dates';

interface TodayViewProps {
  selectedDate: string;
  onSelectDate: (iso: string) => void;
  meals: MealEntry[];
  workouts: WorkoutEntry[];
  yesterdayMealsCount: number;
  dailyCheckIn?: DailyCheckIn;
  onSetEnergy: (date: string, level: EnergyLevel) => void;
  weeklyWorkoutCount: number;
  mealDates: Set<string>;
  workoutDates: Set<string>;
  onAddMeal: () => void;
  onEditMeal: (meal: MealEntry) => void;
  onCopyYesterdayMeals: () => void;
  onAddWorkout: () => void;
  onEditWorkout: (workout: WorkoutEntry) => void;
}

type TimelineItem =
  | { kind: 'meal'; sortTime: string; data: MealEntry }
  | { kind: 'workout'; sortTime: string; data: WorkoutEntry };

export function TodayView({
  selectedDate,
  onSelectDate,
  meals,
  workouts,
  yesterdayMealsCount,
  dailyCheckIn,
  onSetEnergy,
  weeklyWorkoutCount,
  mealDates,
  workoutDates,
  onAddMeal,
  onEditMeal,
  onCopyYesterdayMeals,
  onAddWorkout,
  onEditWorkout,
}: TodayViewProps) {
  const isToday = selectedDate === getTodayISO();

  const timeline = useMemo<TimelineItem[]>(() => {
    const items: TimelineItem[] = [
      ...meals.map((m): TimelineItem => ({ kind: 'meal', sortTime: m.time, data: m })),
      ...workouts.map(
        (w): TimelineItem => ({
          kind: 'workout',
          sortTime: w.time ?? '17:00',
          data: w,
        })
      ),
    ];
    return items.sort((a, b) => a.sortTime.localeCompare(b.sortTime));
  }, [meals, workouts]);

  return (
    <div className="space-y-4 px-4 pt-5 pb-4">
      <InstallBanner />

      {/* Header */}
      <header className="flex items-end justify-between px-1">
        <div>
          <p className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            {isToday ? getGreeting() : formatHebrewDate(selectedDate)}
          </p>
          <h1 className="text-[30px] leading-tight font-bold tracking-tight">
            {isToday ? 'DayToDay' : formatHebrewHeader(selectedDate)}
          </h1>
        </div>
        <button
          type="button"
          onClick={onAddMeal}
          aria-label="הוסף ארוחה"
          className="flex h-10 w-10 items-center justify-center rounded-full shadow-sm"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
        >
          <Plus size={22} strokeWidth={2.4} />
        </button>
      </header>

      {/* Week Strip */}
      <WeekStrip
        selectedDate={selectedDate}
        onSelectDate={onSelectDate}
        mealDates={mealDates}
        workoutDates={workoutDates}
      />

      {/* Quick Summary Row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="ios-card p-3.5">
          <div className="mb-1.5 flex items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--meal-soft)', color: 'var(--meal-dot)' }}
            >
              <Utensils size={14} />
            </span>
            <span className="text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              ארוחות {formatHebrewHeader(selectedDate)}
            </span>
          </div>
          <p className="text-[24px] font-bold tabular-nums leading-none">{meals.length}</p>
        </div>

        <div className="ios-card p-3.5">
          <div className="mb-1.5 flex items-center gap-2">
            <span
              className="flex h-7 w-7 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--workout-soft)', color: 'var(--workout-dot)' }}
            >
              <Dumbbell size={14} />
            </span>
            <span className="text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              אימונים השבוע
            </span>
          </div>
          <div className="flex items-baseline gap-1">
            <p className="text-[24px] font-bold tabular-nums leading-none">
              {weeklyWorkoutCount}
            </p>
            <span className="text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
              / 4
            </span>
          </div>
        </div>
      </div>

      {/* Gentle Daily Energy Check-in */}
      <section className="ios-card px-3.5 py-3">
        <div className="mb-2 flex items-center justify-between px-0.5">
          <span className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            איך האנרגיה {formatHebrewHeader(selectedDate)}?
          </span>
          {dailyCheckIn && (
            <span className="text-[12px] font-medium" style={{ color: 'var(--text-primary)' }}>
              {ENERGY_OPTIONS.find((e) => e.level === dailyCheckIn.energy)?.label}
            </span>
          )}
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {ENERGY_OPTIONS.map((opt) => {
            const active = dailyCheckIn?.energy === opt.level;
            return (
              <button
                key={opt.level}
                type="button"
                onClick={() => onSetEnergy(selectedDate, opt.level)}
                className="flex flex-col items-center justify-center gap-0.5 rounded-2xl py-2"
                style={{
                  backgroundColor: active ? 'var(--accent)' : 'var(--bg-input)',
                  color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                }}
              >
                <span className="text-[17px] leading-none">{opt.emoji}</span>
                <span className="text-[10px] font-medium">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Primary Quick Actions */}
      <div className="grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={onAddMeal}
          className="flex items-center justify-center gap-2 rounded-2xl py-3.5 text-[14px] font-semibold shadow-sm"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
        >
          <Plus size={16} strokeWidth={2.4} />
          <span>תיעוד ארוחה</span>
        </button>
        <button
          type="button"
          onClick={onAddWorkout}
          className="ios-card flex items-center justify-center gap-2 py-3.5 text-[14px] font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          <Dumbbell size={16} />
          <span>תיעוד אימון</span>
        </button>
      </div>

      {/* Unified Daily Timeline */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-[16px] font-semibold">ציר היום</h2>
          <div className="flex items-center gap-2">
            {meals.length === 0 && yesterdayMealsCount > 0 && (
              <button
                type="button"
                onClick={onCopyYesterdayMeals}
                className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
              >
                <Copy size={11} />
                <span>שכפל מאתמול ({yesterdayMealsCount})</span>
              </button>
            )}
            <span className="text-[12px]" style={{ color: 'var(--text-tertiary)' }}>
              {formatHebrewDate(selectedDate)}
            </span>
          </div>
        </div>

        {timeline.length === 0 ? (
          <div className="ios-card flex flex-col items-center justify-center px-6 py-9 text-center">
            <div
              className="mb-3 flex h-12 w-12 items-center justify-center rounded-full"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
            >
              <Utensils size={20} />
            </div>
            <p className="text-[15px] font-semibold">יום חדש ונקי</p>
            <p className="mt-1 max-w-[260px] text-[13px]" style={{ color: 'var(--text-secondary)' }}>
              תעדי ארוחה או אימון בלחיצה אחת — הכול יסתדר כאן אוטומטית לפי שעות היום.
            </p>
            {yesterdayMealsCount > 0 && (
              <button
                type="button"
                onClick={onCopyYesterdayMeals}
                className="mt-4 flex items-center gap-1.5 rounded-full px-4 py-2 text-[13px] font-semibold"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
              >
                <Copy size={14} />
                <span>שכפול {yesterdayMealsCount} ארוחות מאתמול</span>
              </button>
            )}
          </div>
        ) : (
          <div className="relative space-y-2.5 pr-4">
            {/* Subtle vertical timeline line */}
            <div
              className="pointer-events-none absolute top-4 right-[7px] bottom-4 w-[2px] rounded-full"
              style={{ backgroundColor: 'var(--border-subtle)' }}
            />

            {timeline.map((item) => {
              if (item.kind === 'meal') {
                const meal = item.data;
                return (
                  <div key={`meal-${meal.id}`} className="relative">
                    <span
                      className="absolute top-5 -right-[15px] h-2.5 w-2.5 rounded-full ring-4"
                      style={{
                        backgroundColor: 'var(--meal-dot)',
                        boxShadow: '0 0 0 3px var(--bg-page)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => onEditMeal(meal)}
                      className="ios-card flex w-full items-start justify-between gap-3 px-4 py-3.5 text-right"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-[15px] font-semibold">{meal.food}</span>
                          <span
                            className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                            style={{ backgroundColor: 'var(--meal-soft)', color: 'var(--meal-dot)' }}
                          >
                            {meal.category}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                          {meal.amount}
                        </p>
                        {meal.notes && (
                          <p className="mt-1 text-[12px]" style={{ color: 'var(--text-tertiary)' }}>
                            {meal.notes}
                          </p>
                        )}
                      </div>
                      <div
                        className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium tabular-nums"
                        style={{
                          backgroundColor: 'var(--bg-subtle)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        <Clock size={12} />
                        <span>{meal.time}</span>
                      </div>
                    </button>
                  </div>
                );
              }

              const workout = item.data;
              const isRun = workout.type === 'run';
              return (
                <div key={`workout-${workout.id}`} className="relative">
                  <span
                    className="absolute top-5 -right-[15px] h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: isRun ? 'var(--run-dot)' : 'var(--workout-dot)',
                      boxShadow: '0 0 0 3px var(--bg-page)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => onEditWorkout(workout)}
                    className="ios-card flex w-full items-start gap-3 p-3.5 text-right"
                  >
                    <span
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl"
                      style={{
                        backgroundColor: isRun ? 'var(--run-soft)' : 'var(--workout-soft)',
                        color: isRun ? 'var(--run-dot)' : 'var(--workout-dot)',
                      }}
                    >
                      {isRun ? (
                        <Footprints size={18} />
                      ) : workout.type === 'gym' ? (
                        <Dumbbell size={18} />
                      ) : (
                        <Sparkles size={18} />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[15px] font-semibold">
                            {WORKOUT_TYPE_LABELS[workout.type]}
                          </span>
                          {workout.gymSplit && (
                            <span
                              className="rounded-full px-2 py-0.5 text-[11px] font-medium"
                              style={{
                                backgroundColor: 'var(--workout-soft)',
                                color: 'var(--workout-dot)',
                              }}
                            >
                              {workout.gymSplit}
                            </span>
                          )}
                          <span
                            className="rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums"
                            style={{
                              backgroundColor: 'var(--bg-subtle)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {formatDuration(workout.durationMinutes, workout.durationSeconds)}
                          </span>
                        </div>
                        {workout.time && (
                          <span
                            className="flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-medium tabular-nums"
                            style={{
                              backgroundColor: 'var(--bg-subtle)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            <Clock size={12} />
                            {workout.time}
                          </span>
                        )}
                      </div>

                      {isRun && workout.distanceKm && (
                        <p
                          className="mt-1 text-[13px] font-medium tabular-nums"
                          style={{ color: 'var(--run-dot)' }}
                        >
                          {workout.distanceKm} ק&quot;מ
                          {workout.paceMinPerKm
                            ? ` • קצב ${formatPace(workout.paceMinPerKm)} דק׳/ק"מ`
                            : ''}
                        </p>
                      )}

                      {workout.exercises && workout.exercises.length > 0 && (
                        <p className="mt-1 text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                          {workout.exercises.length} תרגילים:{' '}
                          {workout.exercises
                            .slice(0, 3)
                            .map((ex) => ex.name)
                            .join(', ')}
                          {workout.exercises.length > 3 ? '...' : ''}
                        </p>
                      )}

                      {workout.meaning && (
                        <p className="mt-1 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                          {workout.meaning}
                        </p>
                      )}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
