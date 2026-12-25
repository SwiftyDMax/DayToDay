import { useMemo, useState } from 'react';
import { Clock, Dumbbell, Footprints, Plus, Sparkles } from 'lucide-react';
import {
  WORKOUT_TYPE_LABELS,
  type WorkoutEntry,
  type WorkoutType,
} from '../types';
import {
  formatDayName,
  formatDuration,
  formatPace,
  formatShortDate,
  getTodayISO,
  getWeekDaysISO,
} from '../utils/dates';

interface WorkoutsViewProps {
  workouts: WorkoutEntry[];
  onAddWorkout: () => void;
  onEditWorkout: (workout: WorkoutEntry) => void;
}

type FilterType = 'all' | WorkoutType;

export function WorkoutsView({
  workouts,
  onAddWorkout,
  onEditWorkout,
}: WorkoutsViewProps) {
  const [filter, setFilter] = useState<FilterType>('all');

  const today = getTodayISO();
  const thisWeekSet = useMemo(() => new Set(getWeekDaysISO(today)), [today]);

  const weeklyWorkouts = useMemo(
    () => workouts.filter((w) => thisWeekSet.has(w.date)),
    [workouts, thisWeekSet]
  );

  const weeklyMinutes = useMemo(
    () => weeklyWorkouts.reduce((sum, w) => sum + w.durationMinutes, 0),
    [weeklyWorkouts]
  );

  const weeklyRunKm = useMemo(
    () =>
      Number(
        weeklyWorkouts
          .filter((w) => w.type === 'run' && w.distanceKm)
          .reduce((sum, w) => sum + (w.distanceKm ?? 0), 0)
          .toFixed(1)
      ),
    [weeklyWorkouts]
  );

  const filteredWorkouts = useMemo(() => {
    const base = filter === 'all' ? workouts : workouts.filter((w) => w.type === filter);
    return [...base].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    });
  }, [workouts, filter]);

  const progressPct = Math.min(100, Math.round((weeklyWorkouts.length / 4) * 100));

  return (
    <div className="space-y-4 px-4 pt-5 pb-4">
      <header className="flex items-end justify-between px-1">
        <div>
          <p className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            מעקב אישי
          </p>
          <h1 className="text-[30px] leading-tight font-bold tracking-tight">אימונים</h1>
        </div>
        <button
          type="button"
          onClick={onAddWorkout}
          aria-label="הוסף אימון"
          className="flex h-10 w-10 items-center justify-center rounded-full shadow-sm"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
        >
          <Plus size={22} strokeWidth={2.4} />
        </button>
      </header>

      {/* Weekly Progress Card */}
      <div className="ios-card p-4">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              השבוע שלי
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <span className="text-[28px] font-bold tabular-nums leading-none">
                {weeklyWorkouts.length}
              </span>
              <span className="text-[14px]" style={{ color: 'var(--text-secondary)' }}>
                מתוך 3–4 אימונים
              </span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span
              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[12px] font-medium tabular-nums"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
            >
              <Clock size={12} />
              {weeklyMinutes} דק׳
            </span>
            {weeklyRunKm > 0 && (
              <span
                className="inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[11px] font-medium tabular-nums"
                style={{ backgroundColor: 'var(--run-soft)', color: 'var(--run-dot)' }}
              >
                <Footprints size={11} />
                {weeklyRunKm} ק&quot;מ
              </span>
            )}
          </div>
        </div>
        <div
          className="mt-3.5 h-2 w-full overflow-hidden rounded-full"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${progressPct}%`,
              backgroundColor: 'var(--workout-dot)',
            }}
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
        {(
          [
            { id: 'all', label: 'הכול' },
            { id: 'gym', label: 'חדר כושר' },
            { id: 'run', label: 'ריצה' },
            { id: 'other', label: 'אחר' },
          ] as { id: FilterType; label: string }[]
        ).map((item) => {
          const active = filter === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              className="shrink-0 rounded-full px-4 py-1.5 text-[13px] font-medium"
              style={{
                backgroundColor: active ? 'var(--accent)' : 'var(--bg-card)',
                color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                border: active ? 'none' : '1px solid var(--border-subtle)',
              }}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Workout List */}
      {filteredWorkouts.length === 0 ? (
        <div className="ios-card flex flex-col items-center justify-center px-6 py-10 text-center">
          <div
            className="mb-3 flex h-12 w-12 items-center justify-center rounded-full"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
          >
            <Dumbbell size={22} />
          </div>
          <p className="text-[15px] font-medium">עדיין אין אימונים לתצוגה</p>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            לחצי על + כדי לתעד אימון חדר כושר, ריצה או כל פעילות אחרת.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredWorkouts.map((workout) => (
            <button
              key={workout.id}
              type="button"
              onClick={() => onEditWorkout(workout)}
              className="ios-card flex w-full items-start gap-3 p-4 text-right"
            >
              <span
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
                style={{
                  backgroundColor:
                    workout.type === 'run' ? 'var(--run-soft)' : 'var(--workout-soft)',
                  color: workout.type === 'run' ? 'var(--run-dot)' : 'var(--workout-dot)',
                }}
              >
                {workout.type === 'run' ? (
                  <Footprints size={19} />
                ) : workout.type === 'gym' ? (
                  <Dumbbell size={19} />
                ) : (
                  <Sparkles size={19} />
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
                  </div>
                  <span
                    className="shrink-0 text-[12px] tabular-nums"
                    style={{ color: 'var(--text-tertiary)' }}
                  >
                    {formatShortDate(workout.date)}
                  </span>
                </div>

                <div
                  className="mt-1 flex flex-wrap items-center gap-2 text-[12px] tabular-nums"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  <span>{formatDayName(workout.date)}</span>
                  <span>•</span>
                  <span>{formatDuration(workout.durationMinutes, workout.durationSeconds)}</span>
                  {workout.type === 'run' && workout.distanceKm && (
                    <>
                      <span>•</span>
                      <span style={{ color: 'var(--run-dot)', fontWeight: 500 }}>
                        {workout.distanceKm} ק&quot;מ
                        {workout.paceMinPerKm
                          ? ` (${formatPace(workout.paceMinPerKm)} דק׳/ק"מ)`
                          : ''}
                      </span>
                    </>
                  )}
                </div>

                {workout.exercises && workout.exercises.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1">
                    {workout.exercises.slice(0, 4).map((ex) => (
                      <span
                        key={ex.id}
                        className="rounded-lg px-2 py-0.5 text-[11px]"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          color: 'var(--text-secondary)',
                        }}
                      >
                        {ex.name}
                        {ex.weight ? ` (${ex.weight} ק"ג)` : ''}
                      </span>
                    ))}
                    {workout.exercises.length > 4 && (
                      <span
                        className="rounded-lg px-2 py-0.5 text-[11px]"
                        style={{
                          backgroundColor: 'var(--bg-input)',
                          color: 'var(--text-tertiary)',
                        }}
                      >
                        +{workout.exercises.length - 4}
                      </span>
                    )}
                  </div>
                )}

                {workout.meaning && (
                  <p className="mt-1.5 text-[13px]" style={{ color: 'var(--text-primary)' }}>
                    {workout.meaning}
                  </p>
                )}
                {workout.notes && (
                  <p className="mt-1 text-[12px]" style={{ color: 'var(--text-tertiary)' }}>
                    {workout.notes}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
