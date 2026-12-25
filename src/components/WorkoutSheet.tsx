import { useEffect, useMemo, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Copy,
  Dumbbell,
  Footprints,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  GYM_SPLITS,
  WORKOUT_TYPE_LABELS,
  type GymExercise,
  type GymSplit,
  type WorkoutEntry,
  type WorkoutType,
} from '../types';
import {
  calculatePaceFromSeconds,
  createId,
  formatDurationInput,
  formatPace,
  getNowTime,
  parseDurationToSeconds,
  parsePaceInput,
} from '../utils/dates';
import { BottomSheet } from './BottomSheet';

interface WorkoutSheetProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
  initialWorkout?: WorkoutEntry | null;
  pastWorkouts: WorkoutEntry[];
  onSave: (workout: WorkoutEntry) => void;
  onDelete?: (id: string) => void;
}

export function WorkoutSheet({
  open,
  onClose,
  defaultDate,
  initialWorkout,
  pastWorkouts,
  onSave,
  onDelete,
}: WorkoutSheetProps) {
  const [type, setType] = useState<WorkoutType>('gym');
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(getNowTime());
  const [durationInput, setDurationInput] = useState('45');
  const [meaning, setMeaning] = useState('');
  const [gymSplit, setGymSplit] = useState<GymSplit>('Push');
  const [exercises, setExercises] = useState<GymExercise[]>([]);
  const [exercisesOpen, setExercisesOpen] = useState(false);
  const [distanceKm, setDistanceKm] = useState('');
  const [manualPaceInput, setManualPaceInput] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (!open) return;
    if (initialWorkout) {
      setType(initialWorkout.type);
      setDate(initialWorkout.date);
      setTime(initialWorkout.time ?? getNowTime());
      setDurationInput(
        formatDurationInput(initialWorkout.durationMinutes, initialWorkout.durationSeconds)
      );
      setMeaning(initialWorkout.meaning);
      setGymSplit(initialWorkout.gymSplit ?? 'Push');
      setExercises(initialWorkout.exercises ?? []);
      setExercisesOpen((initialWorkout.exercises?.length ?? 0) > 0);
      setDistanceKm(initialWorkout.distanceKm ? String(initialWorkout.distanceKm) : '');
      setManualPaceInput(
        initialWorkout.paceMinPerKm ? formatPace(initialWorkout.paceMinPerKm) : ''
      );
      setNotes(initialWorkout.notes ?? '');
    } else {
      setType('gym');
      setDate(defaultDate);
      setTime(getNowTime());
      setDurationInput('45');
      setMeaning('');
      setGymSplit('Push');
      setExercises([]);
      setExercisesOpen(false);
      setDistanceKm('');
      setManualPaceInput('');
      setNotes('');
    }
  }, [open, initialWorkout, defaultDate]);

  const durationSeconds = parseDurationToSeconds(durationInput);
  const parsedDistance = Number(distanceKm);
  const computedPace =
    type === 'run' ? calculatePaceFromSeconds(parsedDistance, durationSeconds) : undefined;
  const parsedManualPace = parsePaceInput(manualPaceInput);
  const effectivePace = parsedManualPace ?? computedPace;

  // Find latest previous gym workout with same split that has exercises
  const previousSplitWorkout = useMemo(() => {
    if (type !== 'gym') return null;
    return (
      [...pastWorkouts]
        .filter(
          (w) =>
            w.type === 'gym' &&
            w.gymSplit === gymSplit &&
            w.id !== initialWorkout?.id &&
            (w.exercises?.length ?? 0) > 0
        )
        .sort((a, b) => b.date.localeCompare(a.date))[0] ?? null
    );
  }, [type, gymSplit, pastWorkouts, initialWorkout]);

  const addExerciseRow = () => {
    setExercisesOpen(true);
    setExercises((prev) => [...prev, { id: createId(), name: '', sets: '', reps: '', weight: '' }]);
  };

  const updateExercise = (id: string, field: keyof GymExercise, value: string) => {
    setExercises((prev) => prev.map((ex) => (ex.id === id ? { ...ex, [field]: value } : ex)));
  };

  const removeExercise = (id: string) => {
    setExercises((prev) => prev.filter((ex) => ex.id !== id));
  };

  const loadPreviousSplitExercises = () => {
    if (!previousSplitWorkout?.exercises) return;
    setExercises(
      previousSplitWorkout.exercises.map((ex) => ({
        ...ex,
        id: createId(),
      }))
    );
    setExercisesOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const totalSecs = durationSeconds ?? 45 * 60;
    const durationMinutes = Math.max(1, Math.round(totalSecs / 60));

    const cleanExercises =
      type === 'gym'
        ? exercises
            .map((ex) => ({
              ...ex,
              name: ex.name.trim(),
              sets: ex.sets?.trim() || undefined,
              reps: ex.reps?.trim() || undefined,
              weight: ex.weight?.trim() || undefined,
            }))
            .filter((ex) => ex.name.length > 0)
        : undefined;

    const entry: WorkoutEntry = {
      id: initialWorkout ? initialWorkout.id : createId(),
      date,
      time,
      type,
      durationMinutes,
      durationSeconds: totalSecs,
      meaning: meaning.trim(),
      gymSplit: type === 'gym' ? gymSplit : undefined,
      exercises: cleanExercises && cleanExercises.length > 0 ? cleanExercises : undefined,
      distanceKm: type === 'run' && parsedDistance > 0 ? parsedDistance : undefined,
      paceMinPerKm: type === 'run' && effectivePace && effectivePace > 0 ? effectivePace : undefined,
      notes: notes.trim() || undefined,
      createdAt: initialWorkout ? initialWorkout.createdAt : new Date().toISOString(),
    };

    onSave(entry);
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={initialWorkout ? 'עריכת אימון' : 'תיעוד אימון'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Segmented Control */}
        <div>
          <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            סוג אימון
          </label>
          <div
            className="grid grid-cols-3 gap-1 rounded-2xl p-1"
            style={{ backgroundColor: 'var(--bg-subtle)' }}
          >
            {(['gym', 'run', 'other'] as WorkoutType[]).map((item) => {
              const active = type === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setType(item)}
                  className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[14px] font-medium"
                  style={{
                    backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    boxShadow: active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                  }}
                >
                  {item === 'gym' && <Dumbbell size={15} />}
                  {item === 'run' && <Footprints size={15} />}
                  {item === 'other' && <Sparkles size={15} />}
                  <span>{WORKOUT_TYPE_LABELS[item]}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Dynamic Gym Split */}
        {type === 'gym' && (
          <div className="space-y-3">
            <div>
              <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                איזה אימון בחדר כושר?
              </label>
              <div className="flex flex-wrap gap-1.5">
                {GYM_SPLITS.map((split) => {
                  const active = gymSplit === split;
                  return (
                    <button
                      key={split}
                      type="button"
                      onClick={() => setGymSplit(split)}
                      className="rounded-full px-3.5 py-2 text-[13px] font-medium"
                      style={{
                        backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                        color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                      }}
                    >
                      {split}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional collapsible gym exercises */}
            <div className="rounded-2xl p-3" style={{ backgroundColor: 'var(--bg-input)' }}>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setExercisesOpen((v) => !v)}
                  className="flex items-center gap-1.5 text-[13px] font-semibold"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {exercisesOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
                  <span>
                    תרגילים ומשקלים (אופציונלי
                    {exercises.length > 0 ? ` • ${exercises.length}` : ''})
                  </span>
                </button>
                {previousSplitWorkout && exercises.length === 0 && (
                  <button
                    type="button"
                    onClick={loadPreviousSplitExercises}
                    className="flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium"
                    style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                  >
                    <Copy size={11} />
                    <span>טען מ-{gymSplit} קודם</span>
                  </button>
                )}
              </div>

              {exercisesOpen && (
                <div className="mt-3 space-y-2">
                  {exercises.map((ex) => (
                    <div
                      key={ex.id}
                      className="space-y-1.5 rounded-xl p-2.5"
                      style={{ backgroundColor: 'var(--bg-card)' }}
                    >
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          className="ios-input py-2 text-[14px]"
                          placeholder="שם התרגיל (לדוגמה: סקוואט)"
                          value={ex.name}
                          onChange={(e) => updateExercise(ex.id, 'name', e.target.value)}
                        />
                        <button
                          type="button"
                          onClick={() => removeExercise(ex.id)}
                          aria-label="הסר תרגיל"
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                          style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-secondary)' }}
                        >
                          <X size={15} />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        <input
                          type="text"
                          inputMode="numeric"
                          className="ios-input py-1.5 text-[13px] tabular-nums"
                          placeholder="סטים"
                          value={ex.sets ?? ''}
                          onChange={(e) => updateExercise(ex.id, 'sets', e.target.value)}
                        />
                        <input
                          type="text"
                          inputMode="numeric"
                          className="ios-input py-1.5 text-[13px] tabular-nums"
                          placeholder="חזרות"
                          value={ex.reps ?? ''}
                          onChange={(e) => updateExercise(ex.id, 'reps', e.target.value)}
                        />
                        <input
                          type="text"
                          inputMode="decimal"
                          className="ios-input py-1.5 text-[13px] tabular-nums"
                          placeholder='משקל (ק"ג)'
                          value={ex.weight ?? ''}
                          onChange={(e) => updateExercise(ex.id, 'weight', e.target.value)}
                        />
                      </div>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addExerciseRow}
                    className="flex w-full items-center justify-center gap-1.5 rounded-xl py-2 text-[13px] font-medium"
                    style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-primary)' }}
                  >
                    <Plus size={14} />
                    <span>הוספת תרגיל</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Duration, Time, Date */}
        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="mb-1.5 block text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              {type === 'run' ? 'זמן (דק׳ או MM:SS)' : 'משך (דקות)'}
            </label>
            <input
              type="text"
              dir="ltr"
              className="ios-input text-center tabular-nums"
              placeholder={type === 'run' ? '26:30' : '45'}
              value={durationInput}
              onChange={(e) => setDurationInput(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              שעה
            </label>
            <input
              type="time"
              className="ios-input tabular-nums"
              value={time}
              onChange={(e) => setTime(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              תאריך
            </label>
            <input
              type="date"
              className="ios-input tabular-nums"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
        </div>

        {/* Dynamic Running fields */}
        {type === 'run' && (
          <div className="space-y-2.5 rounded-2xl p-3.5" style={{ backgroundColor: 'var(--run-soft)' }}>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  מרחק (ק&quot;מ)
                </label>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.01"
                  min={0}
                  className="ios-input tabular-nums"
                  placeholder="לדוגמה: 5"
                  value={distanceKm}
                  onChange={(e) => setDistanceKm(e.target.value)}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                  קצב (דק&apos;/ק&quot;מ)
                </label>
                <input
                  type="text"
                  dir="ltr"
                  className="ios-input text-center tabular-nums"
                  placeholder={computedPace ? `${formatPace(computedPace)} (אוטומטי)` : '5:30'}
                  value={manualPaceInput}
                  onChange={(e) => setManualPaceInput(e.target.value)}
                />
              </div>
            </div>
            <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
              {computedPace && !manualPaceInput
                ? `קצב מחושב אוטומטית: ${formatPace(computedPace)} דק׳/ק"מ (אפשר גם להקליד ידנית)`
                : 'אפשר להכניס זמן בפורמט 26:30 ומרחק לחישוב אוטומטי, או להקליד קצב ידנית.'}
            </p>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            משמעות האימון
          </label>
          <input
            type="text"
            className="ios-input"
            placeholder="לדוגמה: אימון כוח להתקדמות, ריצה קלה לשחרור..."
            value={meaning}
            onChange={(e) => setMeaning(e.target.value)}
          />
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            הערות / איך הרגשתי (אופציונלי)
          </label>
          <textarea
            className="ios-input min-h-[68px] resize-none"
            placeholder="אנרגיה, מה הלך טוב היום..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-2 pt-2">
          {initialWorkout && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(initialWorkout.id);
                onClose();
              }}
              aria-label="מחק אימון"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--danger)' }}
            >
              <Trash2 size={18} />
            </button>
          )}
          <button
            type="submit"
            className="h-12 flex-1 rounded-2xl text-[16px] font-semibold"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
          >
            {initialWorkout ? 'שמירת שינויים' : 'שמירת אימון'}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
