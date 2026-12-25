import { useRef, useState } from 'react';
import {
  Cloud,
  CloudOff,
  Download,
  LogOut,
  Monitor,
  Moon,
  RefreshCw,
  Share,
  Star,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  CloudConfig,
  DailyCheckIn,
  FavoriteMeal,
  MealEntry,
  SyncState,
  ThemeMode,
  WorkoutEntry,
} from '../types';

interface SettingsViewProps {
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  cloudConfig: CloudConfig | null;
  syncState: SyncState;
  onSaveCloudConfig: (config: CloudConfig | null) => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
  onSignOut: () => Promise<void>;
  onSyncNow: () => Promise<void>;
  favorites: FavoriteMeal[];
  onDeleteFavorite: (id: string) => void;
  meals: MealEntry[];
  workouts: WorkoutEntry[];
  checkIns: Record<string, DailyCheckIn>;
  onImportBackup: (data: {
    meals: MealEntry[];
    workouts: WorkoutEntry[];
    favorites: FavoriteMeal[];
    checkIns?: Record<string, DailyCheckIn>;
  }) => void;
}

export function SettingsView({
  theme,
  onChangeTheme,
  cloudConfig,
  syncState,
  onSaveCloudConfig,
  onSignIn,
  onSignUp,
  onSignOut,
  onSyncNow,
  favorites,
  onDeleteFavorite,
  meals,
  workouts,
  checkIns,
  onImportBackup,
}: SettingsViewProps) {
  const [url, setUrl] = useState(cloudConfig?.url ?? '');
  const [anonKey, setAnonKey] = useState(cloudConfig?.anonKey ?? '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSaveCloud = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim() || !anonKey.trim()) {
      onSaveCloudConfig(null);
      setAuthMessage('חיבור הענן הוסר. הנתונים נשמרים מקומית במכשיר.');
      return;
    }
    onSaveCloudConfig({ url: url.trim(), anonKey: anonKey.trim() });
    setAuthMessage('הגדרות Supabase נשמרו! אפשר להתחבר או להירשם כעת.');
  };

  const handleAuth = async (mode: 'signin' | 'signup') => {
    setBusy(true);
    setAuthMessage(null);
    try {
      if (mode === 'signin') {
        await onSignIn(email.trim(), password);
        setAuthMessage('התחברת בהצלחה! הנתונים מסונכרנים עם הענן.');
      } else {
        await onSignUp(email.trim(), password);
        setAuthMessage('החשבון נוצר! בדקי מייל לאימות אם נדרש, או התחברי.');
      }
      setPassword('');
    } catch (err) {
      setAuthMessage(err instanceof Error ? err.message : 'שגיאה בהתחברות לענן');
    } finally {
      setBusy(false);
    }
  };

  const handleExport = () => {
    const payload = {
      app: 'DayToDay',
      exportedAt: new Date().toISOString(),
      meals,
      workouts,
      favorites,
      checkIns,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `daytoday-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (Array.isArray(parsed.meals) && Array.isArray(parsed.workouts)) {
          onImportBackup({
            meals: parsed.meals,
            workouts: parsed.workouts,
            favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
            checkIns:
              parsed.checkIns && typeof parsed.checkIns === 'object'
                ? parsed.checkIns
                : undefined,
          });
          setAuthMessage('הגיבוי שוחזר בהצלחה!');
        } else {
          setAuthMessage('קובץ הגיבוי אינו תקין.');
        }
      } catch {
        setAuthMessage('לא ניתן היה לקרוא את הקובץ.');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4 px-4 pt-5 pb-4">
      <header className="px-1">
        <p className="text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
          DayToDay
        </p>
        <h1 className="text-[30px] leading-tight font-bold tracking-tight">הגדרות</h1>
      </header>

      {/* Theme Switcher */}
      <section className="ios-card p-4">
        <h2 className="mb-3 text-[15px] font-semibold">תצוגה וצבעים</h2>
        <div
          className="grid grid-cols-3 gap-1 rounded-2xl p-1"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          {(
            [
              { id: 'light', label: 'בהיר', icon: Sun },
              { id: 'dark', label: 'כהה', icon: Moon },
              { id: 'system', label: 'מערכת', icon: Monitor },
            ] as const
          ).map(({ id, label, icon: Icon }) => {
            const active = theme === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => onChangeTheme(id)}
                className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-medium"
                style={{
                  backgroundColor: active ? 'var(--bg-card)' : 'transparent',
                  color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                  boxShadow: active ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
                }}
              >
                <Icon size={15} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Cloud Sync (Supabase) */}
      <section className="ios-card space-y-3 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {syncState.status === 'connected' ? (
              <Cloud size={18} style={{ color: 'var(--workout-dot)' }} />
            ) : (
              <CloudOff size={18} style={{ color: 'var(--text-secondary)' }} />
            )}
            <h2 className="text-[15px] font-semibold">סנכרון לענן (Supabase)</h2>
          </div>
          <span
            className="rounded-full px-2.5 py-0.5 text-[11px] font-medium"
            style={{
              backgroundColor:
                syncState.status === 'connected' ? 'var(--workout-soft)' : 'var(--bg-subtle)',
              color:
                syncState.status === 'connected' ? 'var(--workout-dot)' : 'var(--text-secondary)',
            }}
          >
            {syncState.status === 'connected'
              ? 'מחובר'
              : syncState.status === 'syncing'
                ? 'מסנכרן...'
                : syncState.status === 'error'
                  ? 'שגיאה'
                  : 'מקומי'}
          </span>
        </div>

        <p className="text-[12px] leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
          {cloudConfig
            ? 'הענן כבר מוכן ומחובר! התחברי או הירשמי עם מייל וסיסמה כדי שהארוחות והאימונים יגובו ויסתנכרנו אוטומטית.'
            : 'הנתונים נשמרים תמיד גם מקומית על האייפון, וכשתחברי פרויקט Supabase חינמי הם יסתנכרנו אוטומטית לענן.'}
        </p>

        {syncState.userEmail ? (
          <div className="space-y-2.5">
            <div
              className="flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-[13px]"
              style={{ backgroundColor: 'var(--bg-input)' }}
            >
              <span className="truncate font-medium">{syncState.userEmail}</span>
              <span className="text-[11px]" style={{ color: 'var(--text-tertiary)' }}>
                מחוברת
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onSyncNow}
                className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-medium"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
              >
                <RefreshCw size={14} />
                סנכרן עכשיו
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-medium"
                style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
              >
                <LogOut size={14} />
                התנתקות
              </button>
            </div>
          </div>
        ) : (
          <>
            {cloudConfig && (
              <div className="space-y-2.5">
                <input
                  type="email"
                  dir="ltr"
                  className="ios-input text-left text-[13px]"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
                <input
                  type="password"
                  dir="ltr"
                  className="ios-input text-left text-[13px]"
                  placeholder="סיסמה"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={busy || !email || !password}
                    onClick={() => handleAuth('signin')}
                    className="rounded-xl py-2.5 text-[13px] font-semibold disabled:opacity-50"
                    style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
                  >
                    התחברות
                  </button>
                  <button
                    type="button"
                    disabled={busy || !email || !password}
                    onClick={() => handleAuth('signup')}
                    className="rounded-xl py-2.5 text-[13px] font-semibold disabled:opacity-50"
                    style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
                  >
                    הרשמה
                  </button>
                </div>
              </div>
            )}

            <details className="pt-1">
              <summary
                className="cursor-pointer text-[12px] font-medium"
                style={{ color: 'var(--text-tertiary)' }}
              >
                הגדרות שרת מתקדמות
              </summary>
              <form onSubmit={handleSaveCloud} className="mt-2.5 space-y-2.5">
                <input
                  type="url"
                  dir="ltr"
                  className="ios-input text-left text-[13px]"
                  placeholder="https://xxxxx.supabase.co"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                />
                <input
                  type="password"
                  dir="ltr"
                  className="ios-input text-left text-[13px]"
                  placeholder="Supabase anon / publishable key"
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                />
                <button
                  type="submit"
                  className="w-full rounded-xl py-2.5 text-[13px] font-semibold"
                  style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
                >
                  שמירת חיבור ענן
                </button>
              </form>
            </details>
          </>
        )}

        {authMessage && (
          <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
            {authMessage}
          </p>
        )}
      </section>

      {/* Favorite Meals */}
      <section className="ios-card p-4">
        <div className="mb-2.5 flex items-center gap-2">
          <Star size={16} style={{ color: 'var(--run-dot)' }} />
          <h2 className="text-[15px] font-semibold">ארוחות מועדפות</h2>
        </div>
        {favorites.length === 0 ? (
          <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
            אפשר לסמן &quot;שמור כמועדף&quot; כשמוסיפים ארוחה כדי לבחור אותה בלחיצה אחת.
          </p>
        ) : (
          <div className="divide-y" style={{ borderColor: 'var(--border-subtle)' }}>
            {favorites.map((fav) => (
              <div
                key={fav.id}
                className="flex items-center justify-between py-2.5"
                style={{ borderColor: 'var(--border-subtle)' }}
              >
                <div>
                  <p className="text-[14px] font-medium">{fav.food}</p>
                  <p className="text-[12px]" style={{ color: 'var(--text-secondary)' }}>
                    {fav.amount} • {fav.category}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteFavorite(fav.id)}
                  aria-label="הסר מועדף"
                  className="p-2"
                  style={{ color: 'var(--text-tertiary)' }}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Backup */}
      <section className="ios-card p-4">
        <h2 className="mb-3 text-[15px] font-semibold">גיבוי ידני</h2>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleExport}
            className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-medium"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
          >
            <Download size={15} />
            ייצוא קובץ
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-[13px] font-medium"
            style={{ backgroundColor: 'var(--bg-subtle)', color: 'var(--text-primary)' }}
          >
            <Upload size={15} />
            שחזור מגיבוי
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </section>

      {/* iPhone PWA install tip */}
      <section className="ios-card space-y-2 p-4">
        <div className="flex items-center gap-2">
          <Share size={16} style={{ color: 'var(--meal-dot)' }} />
          <h2 className="text-[15px] font-semibold">התקנה על מסך הבית באייפון</h2>
        </div>
        <ol
          className="list-inside list-decimal space-y-1 text-[13px] leading-relaxed"
          style={{ color: 'var(--text-secondary)' }}
        >
          <li>פתחי את DayToDay בדפדפן Safari באייפון.</li>
          <li>לחצי על כפתור השיתוף בתחתית המסך.</li>
          <li>בחרי &quot;הוספה למסך הבית&quot; (Add to Home Screen).</li>
        </ol>
      </section>
    </div>
  );
}
