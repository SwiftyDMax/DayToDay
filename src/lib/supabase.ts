import { createClient, SupabaseClient } from '@supabase/supabase-js';
import type {
  CloudConfig,
  DailyCheckIn,
  FavoriteMeal,
  GymExercise,
  MealEntry,
  WorkoutEntry,
} from '../types';

const CLOUD_CONFIG_KEY = 'daytoday_cloud_config';
const DEFAULT_CLOUD_CONFIG: CloudConfig = {
  url: 'https://vtplngdzlfhukgbmweee.supabase.co',
  anonKey: 'sb_publishable_9h3zyyxmzK8893Eyhxcqkw_-atyVHWP',
};

export function getEnvCloudConfig(): CloudConfig | null {
  const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
  const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
  if (url && anonKey) {
    return { url: url.trim(), anonKey: anonKey.trim() };
  }
  return DEFAULT_CLOUD_CONFIG;
}

export function loadStoredCloudConfig(): CloudConfig | null {
  const envCfg = getEnvCloudConfig();
  if (envCfg) return envCfg;
  try {
    const raw = localStorage.getItem(CLOUD_CONFIG_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CloudConfig;
    if (parsed.url && parsed.anonKey) return parsed;
    return null;
  } catch {
    return null;
  }
}

export function saveCloudConfig(config: CloudConfig | null): void {
  try {
    if (!config) {
      localStorage.removeItem(CLOUD_CONFIG_KEY);
    } else {
      localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(config));
    }
  } catch {
    // ignore storage errors
  }
}

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

export function getSupabaseClient(config?: CloudConfig | null): SupabaseClient | null {
  const active = config ?? loadStoredCloudConfig();
  if (!active || !active.url || !active.anonKey) return null;
  const key = `${active.url}::${active.anonKey}`;
  if (cachedClient && cachedKey === key) return cachedClient;
  try {
    cachedClient = createClient(active.url, active.anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        storageKey: 'daytoday-auth-session',
      },
    });
    cachedKey = key;
    return cachedClient;
  } catch {
    return null;
  }
}

interface MealRow {
  id: string;
  date: string;
  time: string;
  food: string;
  amount: string;
  category: MealEntry['category'];
  notes: string | null;
  created_at: string;
}

interface WorkoutRow {
  id: string;
  date: string;
  time?: string | null;
  type: WorkoutEntry['type'];
  duration_minutes: number;
  duration_seconds?: number | null;
  meaning: string;
  gym_split: WorkoutEntry['gymSplit'] | null;
  exercises?: GymExercise[] | null;
  distance_km: number | null;
  pace_min_per_km: number | null;
  notes: string | null;
  created_at: string;
}

interface FavoriteRow {
  id: string;
  food: string;
  amount: string;
  category: FavoriteMeal['category'];
}

interface CheckInRow {
  date: string;
  energy: DailyCheckIn['energy'];
  updated_at: string;
}

export function mapMealFromRow(row: MealRow): MealEntry {
  return {
    id: row.id,
    date: row.date,
    time: row.time,
    food: row.food,
    amount: row.amount,
    category: row.category,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapMealToRow(meal: MealEntry) {
  return {
    id: meal.id,
    date: meal.date,
    time: meal.time,
    food: meal.food,
    amount: meal.amount,
    category: meal.category,
    notes: meal.notes ?? null,
    created_at: meal.createdAt,
    updated_at: new Date().toISOString(),
  };
}

export function mapWorkoutFromRow(row: WorkoutRow): WorkoutEntry {
  return {
    id: row.id,
    date: row.date,
    time: row.time ?? undefined,
    type: row.type,
    durationMinutes: row.duration_minutes,
    durationSeconds: row.duration_seconds ?? undefined,
    meaning: row.meaning,
    gymSplit: row.gym_split ?? undefined,
    exercises: Array.isArray(row.exercises) ? row.exercises : undefined,
    distanceKm: row.distance_km ?? undefined,
    paceMinPerKm: row.pace_min_per_km ?? undefined,
    notes: row.notes ?? undefined,
    createdAt: row.created_at,
  };
}

export function mapWorkoutToRow(workout: WorkoutEntry) {
  return {
    id: workout.id,
    date: workout.date,
    time: workout.time ?? null,
    type: workout.type,
    duration_minutes: workout.durationMinutes,
    duration_seconds: workout.durationSeconds ?? null,
    meaning: workout.meaning,
    gym_split: workout.gymSplit ?? null,
    exercises: workout.exercises && workout.exercises.length > 0 ? workout.exercises : null,
    distance_km: workout.distanceKm ?? null,
    pace_min_per_km: workout.paceMinPerKm ?? null,
    notes: workout.notes ?? null,
    created_at: workout.createdAt,
    updated_at: new Date().toISOString(),
  };
}

export function mapFavoriteFromRow(row: FavoriteRow): FavoriteMeal {
  return {
    id: row.id,
    food: row.food,
    amount: row.amount,
    category: row.category,
  };
}

export async function fetchAllCloudData(client: SupabaseClient) {
  const [mealsRes, workoutsRes, favoritesRes, checkInsRes] = await Promise.all([
    client.from('meals').select('*').order('date', { ascending: false }).order('time', { ascending: true }),
    client.from('workouts').select('*').order('date', { ascending: false }),
    client.from('favorite_meals').select('*').order('created_at', { ascending: false }),
    client.from('daily_checkins').select('*'),
  ]);

  if (mealsRes.error) throw mealsRes.error;
  if (workoutsRes.error) throw workoutsRes.error;
  if (favoritesRes.error) throw favoritesRes.error;

  const checkIns: Record<string, DailyCheckIn> = {};
  if (!checkInsRes.error && Array.isArray(checkInsRes.data)) {
    for (const row of checkInsRes.data as CheckInRow[]) {
      checkIns[row.date] = {
        date: row.date,
        energy: row.energy,
        updatedAt: row.updated_at,
      };
    }
  }

  return {
    meals: (mealsRes.data as MealRow[]).map(mapMealFromRow),
    workouts: (workoutsRes.data as WorkoutRow[]).map(mapWorkoutFromRow),
    favorites: (favoritesRes.data as FavoriteRow[]).map(mapFavoriteFromRow),
    checkIns,
  };
}

export async function pushAllLocalToCloud(
  client: SupabaseClient,
  meals: MealEntry[],
  workouts: WorkoutEntry[],
  favorites: FavoriteMeal[],
  checkIns: Record<string, DailyCheckIn>
) {
  if (meals.length > 0) {
    const { error } = await client.from('meals').upsert(meals.map(mapMealToRow));
    if (error) throw error;
  }
  if (workouts.length > 0) {
    const { error } = await client.from('workouts').upsert(workouts.map(mapWorkoutToRow));
    if (error) throw error;
  }
  if (favorites.length > 0) {
    const { error } = await client.from('favorite_meals').upsert(
      favorites.map((f) => ({
        id: f.id,
        food: f.food,
        amount: f.amount,
        category: f.category,
      }))
    );
    if (error) throw error;
  }
  const checkInList = Object.values(checkIns);
  if (checkInList.length > 0) {
    await client.from('daily_checkins').upsert(
      checkInList.map((c) => ({
        date: c.date,
        energy: c.energy,
        updated_at: c.updatedAt,
      }))
    );
  }
}
