import type {
  DailyCheckIn,
  FavoriteMeal,
  MealEntry,
  ThemeMode,
  WorkoutEntry,
} from '../types';

const MEALS_KEY = 'daytoday_meals_v1';
const WORKOUTS_KEY = 'daytoday_workouts_v1';
const FAVORITES_KEY = 'daytoday_favorites_v1';
const CHECKINS_KEY = 'daytoday_checkins_v1';
const THEME_KEY = 'daytoday_theme_v1';
const INSTALL_DISMISSED_KEY = 'daytoday_install_dismissed_v1';

function readJSON<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJSON<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota errors
  }
}

export function loadMeals(): MealEntry[] {
  return readJSON<MealEntry[]>(MEALS_KEY, []);
}

export function saveMeals(meals: MealEntry[]): void {
  writeJSON(MEALS_KEY, meals);
}

export function loadWorkouts(): WorkoutEntry[] {
  return readJSON<WorkoutEntry[]>(WORKOUTS_KEY, []);
}

export function saveWorkouts(workouts: WorkoutEntry[]): void {
  writeJSON(WORKOUTS_KEY, workouts);
}

export function loadFavorites(): FavoriteMeal[] {
  return readJSON<FavoriteMeal[]>(FAVORITES_KEY, []);
}

export function saveFavorites(favorites: FavoriteMeal[]): void {
  writeJSON(FAVORITES_KEY, favorites);
}

export function loadCheckIns(): Record<string, DailyCheckIn> {
  return readJSON<Record<string, DailyCheckIn>>(CHECKINS_KEY, {});
}

export function saveCheckIns(checkIns: Record<string, DailyCheckIn>): void {
  writeJSON(CHECKINS_KEY, checkIns);
}

export function loadTheme(): ThemeMode {
  const saved = localStorage.getItem(THEME_KEY) as ThemeMode | null;
  if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  return 'light';
}

export function saveTheme(theme: ThemeMode): void {
  localStorage.setItem(THEME_KEY, theme);
}

export function isInstallBannerDismissed(): boolean {
  return localStorage.getItem(INSTALL_DISMISSED_KEY) === '1';
}

export function dismissInstallBanner(): void {
  localStorage.setItem(INSTALL_DISMISSED_KEY, '1');
}
