export type MealCategory =
  | 'בוקר'
  | 'ביניים'
  | 'צהריים'
  | 'ערב'
  | 'לפני אימון'
  | 'אחרי אימון'
  | 'אחר';

export interface MealEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  food: string;
  amount: string;
  category: MealCategory;
  notes?: string;
  createdAt: string;
}

export type WorkoutType = 'gym' | 'run' | 'other';

export type GymSplit =
  | 'Push'
  | 'Pull'
  | 'Legs'
  | 'Upper'
  | 'Lower'
  | 'Full Body'
  | 'אחר';

export interface GymExercise {
  id: string;
  name: string;
  sets?: string;
  reps?: string;
  weight?: string;
}

export interface WorkoutEntry {
  id: string;
  date: string; // YYYY-MM-DD
  time?: string; // HH:mm
  type: WorkoutType;
  durationMinutes: number;
  durationSeconds?: number; // exact total seconds (great for MM:SS runs)
  meaning: string;
  gymSplit?: GymSplit;
  exercises?: GymExercise[];
  distanceKm?: number;
  paceMinPerKm?: number;
  notes?: string;
  createdAt: string;
}

export type EnergyLevel = 1 | 2 | 3 | 4 | 5;

export interface DailyCheckIn {
  date: string; // YYYY-MM-DD
  energy: EnergyLevel;
  updatedAt: string;
}

export interface FavoriteMeal {
  id: string;
  food: string;
  amount: string;
  category: MealCategory;
}

export type ThemeMode = 'light' | 'dark' | 'system';

export type TabId = 'today' | 'workouts' | 'history' | 'settings';

export interface CloudConfig {
  url: string;
  anonKey: string;
}

export interface SyncState {
  status: 'local' | 'connected' | 'syncing' | 'error';
  lastSyncedAt?: string;
  message?: string;
  userEmail?: string;
}

export const MEAL_CATEGORIES: MealCategory[] = [
  'בוקר',
  'ביניים',
  'צהריים',
  'ערב',
  'לפני אימון',
  'אחרי אימון',
  'אחר',
];

export const QUICK_PORTIONS: string[] = [
  'צלחת',
  'קערה',
  'מנה',
  '2 פרוסות',
  'חופן',
  'כוס',
  'יחידה',
];

export const GYM_SPLITS: GymSplit[] = [
  'Push',
  'Pull',
  'Legs',
  'Upper',
  'Lower',
  'Full Body',
  'אחר',
];

export const WORKOUT_TYPE_LABELS: Record<WorkoutType, string> = {
  gym: 'חדר כושר',
  run: 'ריצה',
  other: 'אחר',
};

export const ENERGY_OPTIONS: { level: EnergyLevel; label: string; emoji: string }[] = [
  { level: 1, label: 'עייפה', emoji: '😴' },
  { level: 2, label: 'רגועה', emoji: '😌' },
  { level: 3, label: 'טובה', emoji: '🙂' },
  { level: 4, label: 'אנרגטית', emoji: '✨' },
  { level: 5, label: 'בשיא', emoji: '🔥' },
];
