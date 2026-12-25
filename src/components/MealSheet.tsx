import { useEffect, useMemo, useState } from 'react';
import { Copy, History, Star, Trash2 } from 'lucide-react';
import {
  MEAL_CATEGORIES,
  QUICK_PORTIONS,
  type FavoriteMeal,
  type MealCategory,
  type MealEntry,
} from '../types';
import { createId, getNowTime, getTodayISO } from '../utils/dates';
import { BottomSheet } from './BottomSheet';

interface MealSheetProps {
  open: boolean;
  onClose: () => void;
  defaultDate: string;
  initialMeal?: MealEntry | null;
  favorites: FavoriteMeal[];
  recentMeals: MealEntry[];
  onSave: (meal: MealEntry, saveAsFavorite: boolean) => void;
  onDelete?: (id: string) => void;
  onDuplicateToToday?: (meal: MealEntry) => void;
}

export function MealSheet({
  open,
  onClose,
  defaultDate,
  initialMeal,
  favorites,
  recentMeals,
  onSave,
  onDelete,
  onDuplicateToToday,
}: MealSheetProps) {
  const [food, setFood] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<MealCategory>('בוקר');
  const [date, setDate] = useState(defaultDate);
  const [time, setTime] = useState(getNowTime());
  const [notes, setNotes] = useState('');
  const [saveAsFavorite, setSaveAsFavorite] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialMeal) {
      setFood(initialMeal.food);
      setAmount(initialMeal.amount);
      setCategory(initialMeal.category);
      setDate(initialMeal.date);
      setTime(initialMeal.time);
      setNotes(initialMeal.notes ?? '');
      setSaveAsFavorite(false);
    } else {
      const currentHour = new Date().getHours();
      let suggestedCategory: MealCategory = 'בוקר';
      if (currentHour >= 12 && currentHour < 16) suggestedCategory = 'צהריים';
      else if (currentHour >= 16 && currentHour < 19) suggestedCategory = 'ביניים';
      else if (currentHour >= 19) suggestedCategory = 'ערב';

      setFood('');
      setAmount('');
      setCategory(suggestedCategory);
      setDate(defaultDate);
      setTime(getNowTime());
      setNotes('');
      setSaveAsFavorite(false);
    }
  }, [open, initialMeal, defaultDate]);

  // Unique past meal suggestions for autocomplete
  const pastSuggestions = useMemo(() => {
    const map = new Map<string, MealEntry>();
    const sorted = [...recentMeals].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    for (const m of sorted) {
      const key = m.food.trim().toLowerCase();
      if (key && !map.has(key)) {
        map.set(key, m);
      }
    }
    return Array.from(map.values());
  }, [recentMeals]);

  const matchingSuggestions = useMemo(() => {
    const q = food.trim().toLowerCase();
    if (!q || initialMeal) return [];
    return pastSuggestions
      .filter((m) => {
        const lower = m.food.trim().toLowerCase();
        return lower.includes(q) && lower !== q;
      })
      .slice(0, 4);
  }, [food, pastSuggestions, initialMeal]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedFood = food.trim();
    if (!trimmedFood) return;

    const entry: MealEntry = {
      id: initialMeal ? initialMeal.id : createId(),
      date,
      time,
      food: trimmedFood,
      amount: amount.trim() || 'מנה אחת',
      category,
      notes: notes.trim() || undefined,
      createdAt: initialMeal ? initialMeal.createdAt : new Date().toISOString(),
    };
    onSave(entry, saveAsFavorite);
    onClose();
  };

  const applyPreset = (preset: { food: string; amount: string; category: MealCategory }) => {
    setFood(preset.food);
    setAmount(preset.amount);
    setCategory(preset.category);
  };

  const isPastMeal = Boolean(initialMeal && initialMeal.date !== getTodayISO());

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={initialMeal ? 'עריכת ארוחה' : 'הוספת ארוחה'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {!initialMeal && (favorites.length > 0 || pastSuggestions.length > 0) && (
          <div>
            <p className="mb-2 text-[12px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              {favorites.length > 0 ? 'מועדפים וארוחות אחרונות' : 'בחירה מהירה מהימים האחרונים'}
            </p>
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
              {favorites.map((fav) => (
                <button
                  key={`fav-${fav.id}`}
                  type="button"
                  onClick={() => applyPreset(fav)}
                  className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium"
                  style={{
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-primary)',
                  }}
                >
                  <Star size={12} fill="currentColor" style={{ color: 'var(--run-dot)' }} />
                  <span>{fav.food}</span>
                </button>
              ))}
              {pastSuggestions
                .filter(
                  (m) =>
                    !favorites.some(
                      (f) => f.food.trim().toLowerCase() === m.food.trim().toLowerCase()
                    )
                )
                .slice(0, 6)
                .map((m) => (
                  <button
                    key={`recent-${m.id}`}
                    type="button"
                    onClick={() => applyPreset(m)}
                    className="flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[13px] font-medium"
                    style={{
                      backgroundColor: 'var(--bg-input)',
                      color: 'var(--text-secondary)',
                    }}
                  >
                    <History size={12} />
                    <span>{m.food}</span>
                  </button>
                ))}
            </div>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            מה אכלתי?
          </label>
          <input
            type="text"
            className="ios-input"
            placeholder="לדוגמה: חביתה עם טוסט אבוקדו"
            value={food}
            onChange={(e) => setFood(e.target.value)}
            required
            autoFocus
          />

          {/* Autocomplete suggestions */}
          {matchingSuggestions.length > 0 && (
            <div
              className="mt-2 divide-y overflow-hidden rounded-2xl border"
              style={{
                backgroundColor: 'var(--bg-input)',
                borderColor: 'var(--border-subtle)',
              }}
            >
              {matchingSuggestions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => applyPreset(item)}
                  className="flex w-full items-center justify-between px-3.5 py-2.5 text-right text-[13px]"
                  style={{ borderColor: 'var(--border-subtle)' }}
                >
                  <span className="font-medium">{item.food}</span>
                  <span className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                    {item.amount} • {item.category}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            כמות / מידה
          </label>
          <input
            type="text"
            className="ios-input"
            placeholder="לדוגמה: צלחת, 2 פרוסות, קערה..."
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
          <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-0.5">
            {QUICK_PORTIONS.map((portion) => {
              const active = amount.trim() === portion;
              return (
                <button
                  key={portion}
                  type="button"
                  onClick={() => setAmount(portion)}
                  className="shrink-0 rounded-full px-3 py-1 text-[12px] font-medium"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                  }}
                >
                  {portion}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            סוג ארוחה
          </label>
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-1">
            {MEAL_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className="shrink-0 rounded-full px-3.5 py-2 text-[13px] font-medium"
                  style={{
                    backgroundColor: active ? 'var(--accent)' : 'var(--bg-subtle)',
                    color: active ? 'var(--accent-contrast)' : 'var(--text-primary)',
                  }}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
              שעה
            </label>
            <input
              type="time"
              className="ios-input tabular-nums"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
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

        <div>
          <label className="mb-1.5 block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
            הערה קצרה / איך הרגשתי (אופציונלי)
          </label>
          <textarea
            className="ios-input min-h-[68px] resize-none"
            placeholder="לדוגמה: טעים ומשביע, נתן אנרגיה טובה..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>

        {!initialMeal && (
          <button
            type="button"
            onClick={() => setSaveAsFavorite((prev) => !prev)}
            className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-[14px]"
            style={{ backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)' }}
          >
            <span className="flex items-center gap-2 font-medium">
              <Star
                size={16}
                fill={saveAsFavorite ? 'currentColor' : 'none'}
                style={{ color: saveAsFavorite ? 'var(--run-dot)' : 'var(--text-secondary)' }}
              />
              שמור כמועדף להוספה מהירה
            </span>
            <span
              className="h-5 w-9 rounded-full p-0.5 transition-colors"
              style={{
                backgroundColor: saveAsFavorite ? 'var(--workout-dot)' : 'var(--border-strong)',
              }}
            >
              <span
                className="block h-4 w-4 rounded-full bg-white transition-transform"
                style={{
                  transform: saveAsFavorite ? 'translateX(-16px)' : 'translateX(0)',
                }}
              />
            </span>
          </button>
        )}

        <div className="flex items-center gap-2 pt-2">
          {initialMeal && onDelete && (
            <button
              type="button"
              onClick={() => {
                onDelete(initialMeal.id);
                onClose();
              }}
              aria-label="מחק ארוחה"
              className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--danger)' }}
            >
              <Trash2 size={18} />
            </button>
          )}
          {isPastMeal && initialMeal && onDuplicateToToday && (
            <button
              type="button"
              onClick={() => {
                onDuplicateToToday(initialMeal);
                onClose();
              }}
              className="flex h-12 items-center justify-center gap-1.5 rounded-2xl px-3.5 text-[13px] font-semibold"
              style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
            >
              <Copy size={15} />
              <span>להיום</span>
            </button>
          )}
          <button
            type="submit"
            className="h-12 flex-1 rounded-2xl text-[16px] font-semibold"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
          >
            {initialMeal ? 'שמירת שינויים' : 'שמירת ארוחה'}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
