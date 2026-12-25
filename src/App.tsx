import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AuthGate } from './components/AuthGate';
import { MealSheet } from './components/MealSheet';
import { TabBar } from './components/TabBar';
import { Toast, type ToastData } from './components/Toast';
import { WorkoutSheet } from './components/WorkoutSheet';
import {
  fetchAllCloudData,
  getSupabaseClient,
  loadStoredCloudConfig,
  mapMealToRow,
  mapWorkoutToRow,
  pushAllLocalToCloud,
  saveCloudConfig,
} from './lib/supabase';
import {
  loadCheckIns,
  loadFavorites,
  loadMeals,
  loadTheme,
  loadWorkouts,
  saveCheckIns,
  saveFavorites,
  saveMeals,
  saveTheme,
  saveWorkouts,
} from './store/storage';
import type {
  CloudConfig,
  DailyCheckIn,
  EnergyLevel,
  FavoriteMeal,
  MealEntry,
  SyncState,
  TabId,
  ThemeMode,
  WorkoutEntry,
} from './types';
import { addDays, createId, getNowTime, getTodayISO, getWeekDaysISO } from './utils/dates';
import { HistoryView } from './views/HistoryView';
import { SettingsView } from './views/SettingsView';
import { TodayView } from './views/TodayView';
import { WorkoutsView } from './views/WorkoutsView';

export default function App() {
  const [activeTab, setActiveTab] = useState<TabId>('today');
  const [selectedDate, setSelectedDate] = useState<string>(getTodayISO);
  const [meals, setMeals] = useState<MealEntry[]>(() => loadMeals());
  const [workouts, setWorkouts] = useState<WorkoutEntry[]>(() => loadWorkouts());
  const [favorites, setFavorites] = useState<FavoriteMeal[]>(() => loadFavorites());
  const [checkIns, setCheckIns] = useState<Record<string, DailyCheckIn>>(() => loadCheckIns());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());

  const [cloudConfig, setCloudConfig] = useState<CloudConfig | null>(() => loadStoredCloudConfig());
  const [syncState, setSyncState] = useState<SyncState>({ status: 'local' });
  const [authReady, setAuthReady] = useState(false);

  const [mealSheetOpen, setMealSheetOpen] = useState(false);
  const [editingMeal, setEditingMeal] = useState<MealEntry | null>(null);

  const [workoutSheetOpen, setWorkoutSheetOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<WorkoutEntry | null>(null);

  const [toast, setToast] = useState<ToastData | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, onUndo?: () => void) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: createId(), message, onUndo });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 4500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  // Persist locally
  useEffect(() => {
    saveMeals(meals);
  }, [meals]);

  useEffect(() => {
    saveWorkouts(workouts);
  }, [workouts]);

  useEffect(() => {
    saveFavorites(favorites);
  }, [favorites]);

  useEffect(() => {
    saveCheckIns(checkIns);
  }, [checkIns]);

  // Apply theme
  useEffect(() => {
    saveTheme(theme);
    const apply = () => {
      const resolved =
        theme === 'system'
          ? window.matchMedia('(prefers-color-scheme: dark)').matches
            ? 'dark'
            : 'light'
          : theme;
      document.documentElement.setAttribute('data-theme', resolved);
      const metaColor = resolved === 'dark' ? '#000000' : '#F2F2F7';
      const metas = document.querySelectorAll('meta[name="theme-color"]');
      metas.forEach((m) => m.setAttribute('content', metaColor));
    };

    apply();
    if (theme === 'system') {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      mq.addEventListener('change', apply);
      return () => mq.removeEventListener('change', apply);
    }
  }, [theme]);

  // Handle PWA/Apple Shortcut query params (?action=add-meal / ?action=add-workout)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const action = params.get('action');
    if (action === 'add-meal') {
      setEditingMeal(null);
      setMealSheetOpen(true);
      window.history.replaceState({}, '', window.location.pathname);
    } else if (action === 'add-workout') {
      setEditingWorkout(null);
      setWorkoutSheetOpen(true);
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const syncFromCloud = useCallback(async (config: CloudConfig | null) => {
    const client = getSupabaseClient(config);
    if (!client) {
      setSyncState({ status: 'local' });
      setAuthReady(true);
      return;
    }

    try {
      const { data: sessionData } = await client.auth.getSession();
      const user = sessionData.session?.user;
      if (!user) {
        setSyncState({ status: 'local' });
        setAuthReady(true);
        return;
      }

      const cloudTheme = user.user_metadata?.theme as ThemeMode | undefined;
      if (cloudTheme === 'light' || cloudTheme === 'dark' || cloudTheme === 'system') {
        setTheme(cloudTheme);
        saveTheme(cloudTheme);
      }

      setSyncState({ status: 'syncing', userEmail: user.email });
      const cloud = await fetchAllCloudData(client);
      setMeals(cloud.meals);
      setWorkouts(cloud.workouts);
      setFavorites(cloud.favorites);
      setCheckIns((prev) => ({ ...prev, ...cloud.checkIns }));
      setSyncState({
        status: 'connected',
        userEmail: user.email,
        lastSyncedAt: new Date().toISOString(),
      });
    } catch (err) {
      setSyncState({
        status: 'error',
        message: err instanceof Error ? err.message : 'שגיאת סנכרון',
      });
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    void syncFromCloud(cloudConfig);
    const client = getSupabaseClient(cloudConfig);
    if (!client) return;

    const { data: subscription } = client.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_OUT') {
        setSyncState({ status: 'local' });
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        setSyncState((prev) => ({ ...prev, userEmail: session.user.email }));
      }
    });

    return () => {
      subscription.subscription.unsubscribe();
    };
  }, [cloudConfig, syncFromCloud]);

  const handleChangeTheme = useCallback(
    (nextTheme: ThemeMode) => {
      setTheme(nextTheme);
      saveTheme(nextTheme);
      const client = getSupabaseClient(cloudConfig);
      if (client && syncState.userEmail) {
        void client.auth.updateUser({ data: { theme: nextTheme } });
      }
    },
    [cloudConfig, syncState.userEmail]
  );

  const handleSaveCloudConfig = (config: CloudConfig | null) => {
    saveCloudConfig(config);
    setCloudConfig(config);
    if (!config) {
      setSyncState({ status: 'local' });
    }
  };

  const handleSignIn = async (email: string, password: string) => {
    const client = getSupabaseClient(cloudConfig);
    if (!client) throw new Error('יש להגדיר פרטי Supabase קודם');
    const { data, error } = await client.auth.signInWithPassword({ email, password });
    if (error) throw error;
    if (data.user) {
      await pushAllLocalToCloud(client, meals, workouts, favorites, checkIns);
      await syncFromCloud(cloudConfig);
    }
  };

  const handleSignUp = async (email: string, password: string) => {
    const client = getSupabaseClient(cloudConfig);
    if (!client) throw new Error('יש להגדיר פרטי Supabase קודם');
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) throw error;
    if (data.session) {
      await pushAllLocalToCloud(client, meals, workouts, favorites, checkIns);
      await syncFromCloud(cloudConfig);
    }
  };

  const handleSignOut = async () => {
    const client = getSupabaseClient(cloudConfig);
    if (client) {
      await client.auth.signOut();
    }
    setMeals([]);
    setWorkouts([]);
    setFavorites([]);
    setCheckIns({});
    saveMeals([]);
    saveWorkouts([]);
    saveFavorites([]);
    saveCheckIns({});
    setActiveTab('today');
    setSyncState({ status: 'local' });
  };

  const handleSyncNow = async () => {
    const client = getSupabaseClient(cloudConfig);
    if (!client) return;
    setSyncState((prev) => ({ ...prev, status: 'syncing' }));
    try {
      await pushAllLocalToCloud(client, meals, workouts, favorites, checkIns);
      await syncFromCloud(cloudConfig);
      showToast('הנתונים סונכרנו לענן');
    } catch {
      setSyncState((prev) => ({ ...prev, status: 'error' }));
    }
  };

  // Energy Check-in
  const handleSetEnergy = (date: string, level: EnergyLevel) => {
    const existing = checkIns[date];
    const client = getSupabaseClient(cloudConfig);

    if (existing && existing.energy === level) {
      setCheckIns((prev) => {
        const next = { ...prev };
        delete next[date];
        return next;
      });
      if (client && syncState.userEmail) {
        void client.from('daily_checkins').delete().eq('date', date);
      }
      return;
    }

    const updated: DailyCheckIn = {
      date,
      energy: level,
      updatedAt: new Date().toISOString(),
    };
    setCheckIns((prev) => ({ ...prev, [date]: updated }));
    if (client && syncState.userEmail) {
      void client.from('daily_checkins').upsert({
        date: updated.date,
        energy: updated.energy,
        updated_at: updated.updatedAt,
      });
    }
  };

  // Meal CRUD
  const handleSaveMeal = (meal: MealEntry, saveAsFavorite: boolean) => {
    const isEdit = meals.some((m) => m.id === meal.id);
    setMeals((prev) =>
      isEdit ? prev.map((m) => (m.id === meal.id ? meal : m)) : [...prev, meal]
    );
    setSelectedDate(meal.date);
    showToast(isEdit ? 'הארוחה עודכנה' : 'הארוחה נשמרה');

    let newFav: FavoriteMeal | null = null;
    if (saveAsFavorite) {
      const duplicate = favorites.some(
        (f) => f.food.trim().toLowerCase() === meal.food.trim().toLowerCase()
      );
      if (!duplicate) {
        newFav = {
          id: createId(),
          food: meal.food,
          amount: meal.amount,
          category: meal.category,
        };
        setFavorites((prev) => [newFav!, ...prev]);
      }
    }

    const client = getSupabaseClient(cloudConfig);
    if (client && syncState.userEmail) {
      void client.from('meals').upsert(mapMealToRow(meal));
      if (newFav) {
        void client.from('favorite_meals').upsert({
          id: newFav.id,
          food: newFav.food,
          amount: newFav.amount,
          category: newFav.category,
        });
      }
    }
  };

  const handleDeleteMeal = (id: string) => {
    const removed = meals.find((m) => m.id === id);
    setMeals((prev) => prev.filter((m) => m.id !== id));

    const client = getSupabaseClient(cloudConfig);
    if (client && syncState.userEmail) {
      void client.from('meals').delete().eq('id', id);
    }

    if (removed) {
      showToast('הארוחה נמחקה', () => {
        setMeals((prev) => [...prev, removed]);
        if (client && syncState.userEmail) {
          void client.from('meals').upsert(mapMealToRow(removed));
        }
      });
    }
  };

  const handleDuplicateMealToToday = (meal: MealEntry) => {
    const today = getTodayISO();
    const copy: MealEntry = {
      ...meal,
      id: createId(),
      date: today,
      time: getNowTime(),
      createdAt: new Date().toISOString(),
    };
    setMeals((prev) => [...prev, copy]);
    const client = getSupabaseClient(cloudConfig);
    if (client && syncState.userEmail) {
      void client.from('meals').upsert(mapMealToRow(copy));
    }
    showToast(`"${meal.food}" שוכפל להיום`);
  };

  const handleCopyYesterdayMeals = () => {
    const prevDate = addDays(selectedDate, -1);
    const prevMeals = meals.filter((m) => m.date === prevDate);
    if (prevMeals.length === 0) return;

    const copies: MealEntry[] = prevMeals.map((m) => ({
      ...m,
      id: createId(),
      date: selectedDate,
      createdAt: new Date().toISOString(),
    }));
    const copyIds = new Set(copies.map((c) => c.id));

    setMeals((prev) => [...prev, ...copies]);

    const client = getSupabaseClient(cloudConfig);
    if (client && syncState.userEmail) {
      void client.from('meals').upsert(copies.map(mapMealToRow));
    }

    showToast(`שוכפלו ${copies.length} ארוחות מאתמול`, () => {
      setMeals((prev) => prev.filter((m) => !copyIds.has(m.id)));
      if (client && syncState.userEmail) {
        for (const c of copies) {
          void client.from('meals').delete().eq('id', c.id);
        }
      }
    });
  };

  // Workout CRUD
  const handleSaveWorkout = (workout: WorkoutEntry) => {
    const isEdit = workouts.some((w) => w.id === workout.id);
    setWorkouts((prev) =>
      isEdit ? prev.map((w) => (w.id === workout.id ? workout : w)) : [...prev, workout]
    );
    setSelectedDate(workout.date);
    showToast(isEdit ? 'האימון עודכן' : 'האימון נשמר');

    const client = getSupabaseClient(cloudConfig);
    if (client && syncState.userEmail) {
      void client.from('workouts').upsert(mapWorkoutToRow(workout));
    }
  };

  const handleDeleteWorkout = (id: string) => {
    const removed = workouts.find((w) => w.id === id);
    setWorkouts((prev) => prev.filter((w) => w.id !== id));

    const client = getSupabaseClient(cloudConfig);
    if (client && syncState.userEmail) {
      void client.from('workouts').delete().eq('id', id);
    }

    if (removed) {
      showToast('האימון נמחק', () => {
        setWorkouts((prev) => [...prev, removed]);
        if (client && syncState.userEmail) {
          void client.from('workouts').upsert(mapWorkoutToRow(removed));
        }
      });
    }
  };

  const handleDeleteFavorite = (id: string) => {
    setFavorites((prev) => prev.filter((f) => f.id !== id));
    const client = getSupabaseClient(cloudConfig);
    if (client && syncState.userEmail) {
      void client.from('favorite_meals').delete().eq('id', id);
    }
  };

  const handleImportBackup = (data: {
    meals: MealEntry[];
    workouts: WorkoutEntry[];
    favorites: FavoriteMeal[];
    checkIns?: Record<string, DailyCheckIn>;
  }) => {
    setMeals(data.meals);
    setWorkouts(data.workouts);
    setFavorites(data.favorites);
    if (data.checkIns) {
      setCheckIns(data.checkIns);
    }
    showToast('הגיבוי שוחזר בהצלחה');
  };

  // Derived sets & lists
  const mealDates = useMemo(() => new Set(meals.map((m) => m.date)), [meals]);
  const workoutDates = useMemo(() => new Set(workouts.map((w) => w.date)), [workouts]);

  const selectedDayMeals = useMemo(
    () => meals.filter((m) => m.date === selectedDate),
    [meals, selectedDate]
  );

  const yesterdayMealsCount = useMemo(() => {
    const prevDate = addDays(selectedDate, -1);
    return meals.filter((m) => m.date === prevDate).length;
  }, [meals, selectedDate]);

  const selectedDayWorkouts = useMemo(
    () => workouts.filter((w) => w.date === selectedDate),
    [workouts, selectedDate]
  );

  const weeklyWorkoutCount = useMemo(() => {
    const weekSet = new Set(getWeekDaysISO(getTodayISO()));
    return workouts.filter((w) => weekSet.has(w.date)).length;
  }, [workouts]);

  const openAddMeal = (dateOverride?: string) => {
    if (dateOverride) setSelectedDate(dateOverride);
    setEditingMeal(null);
    setMealSheetOpen(true);
  };

  const openEditMeal = (meal: MealEntry) => {
    setEditingMeal(meal);
    setMealSheetOpen(true);
  };

  const openAddWorkout = () => {
    setEditingWorkout(null);
    setWorkoutSheetOpen(true);
  };

  const openEditWorkout = (workout: WorkoutEntry) => {
    setEditingWorkout(workout);
    setWorkoutSheetOpen(true);
  };

  const toggleThemeQuick = () => {
    const isCurrentlyDark =
      document.documentElement.getAttribute('data-theme') === 'dark';
    handleChangeTheme(isCurrentlyDark ? 'light' : 'dark');
  };

  if (!authReady) {
    return (
      <div className="app-shell flex items-center justify-center">
        <div className="text-center">
          <p className="text-[24px] font-bold tracking-tight">DayToDay</p>
          <p className="mt-1 text-[13px]" style={{ color: 'var(--text-tertiary)' }}>
            טוען...
          </p>
        </div>
      </div>
    );
  }

  if (cloudConfig && !syncState.userEmail) {
    return (
      <AuthGate
        theme={theme}
        onToggleTheme={toggleThemeQuick}
        onSignIn={handleSignIn}
        onSignUp={handleSignUp}
      />
    );
  }

  return (
    <div className="app-shell">
      {activeTab === 'today' && (
        <TodayView
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          meals={selectedDayMeals}
          workouts={selectedDayWorkouts}
          yesterdayMealsCount={yesterdayMealsCount}
          dailyCheckIn={checkIns[selectedDate]}
          onSetEnergy={handleSetEnergy}
          weeklyWorkoutCount={weeklyWorkoutCount}
          mealDates={mealDates}
          workoutDates={workoutDates}
          onAddMeal={() => openAddMeal()}
          onEditMeal={openEditMeal}
          onCopyYesterdayMeals={handleCopyYesterdayMeals}
          onAddWorkout={openAddWorkout}
          onEditWorkout={openEditWorkout}
        />
      )}

      {activeTab === 'workouts' && (
        <WorkoutsView
          workouts={workouts}
          onAddWorkout={openAddWorkout}
          onEditWorkout={openEditWorkout}
        />
      )}

      {activeTab === 'history' && (
        <HistoryView
          selectedDate={selectedDate}
          onSelectDate={setSelectedDate}
          meals={meals}
          workouts={workouts}
          checkIns={checkIns}
          mealDates={mealDates}
          workoutDates={workoutDates}
          onAddMealForDate={(iso) => openAddMeal(iso)}
          onEditMeal={openEditMeal}
          onDuplicateMealToToday={handleDuplicateMealToToday}
          onEditWorkout={openEditWorkout}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsView
          theme={theme}
          onChangeTheme={handleChangeTheme}
          cloudConfig={cloudConfig}
          syncState={syncState}
          onSaveCloudConfig={handleSaveCloudConfig}
          onSignIn={handleSignIn}
          onSignUp={handleSignUp}
          onSignOut={handleSignOut}
          onSyncNow={handleSyncNow}
          favorites={favorites}
          onDeleteFavorite={handleDeleteFavorite}
          meals={meals}
          workouts={workouts}
          checkIns={checkIns}
          onImportBackup={handleImportBackup}
        />
      )}

      <Toast toast={toast} onDismiss={dismissToast} />
      <TabBar activeTab={activeTab} onChange={setActiveTab} />

      <MealSheet
        open={mealSheetOpen}
        onClose={() => setMealSheetOpen(false)}
        defaultDate={selectedDate}
        initialMeal={editingMeal}
        favorites={favorites}
        recentMeals={meals}
        onSave={handleSaveMeal}
        onDelete={handleDeleteMeal}
        onDuplicateToToday={handleDuplicateMealToToday}
      />

      <WorkoutSheet
        open={workoutSheetOpen}
        onClose={() => setWorkoutSheetOpen(false)}
        defaultDate={selectedDate}
        initialWorkout={editingWorkout}
        pastWorkouts={workouts}
        onSave={handleSaveWorkout}
        onDelete={handleDeleteWorkout}
      />
    </div>
  );
}
