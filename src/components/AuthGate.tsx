import { useState } from 'react';
import { Eye, EyeOff, Lock, Moon, ShieldCheck, Sun } from 'lucide-react';
import type { ThemeMode } from '../types';

interface AuthGateProps {
  theme: ThemeMode;
  onToggleTheme: () => void;
  onSignIn: (email: string, password: string) => Promise<void>;
  onSignUp: (email: string, password: string) => Promise<void>;
}

function translateAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'אימייל או סיסמה לא נכונים. נסי שוב.';
  }
  if (lower.includes('email not confirmed')) {
    return 'צריך לאשר קודם את המייל שנשלח אלייך ואז להתחבר.';
  }
  if (lower.includes('user already registered')) {
    return 'כבר קיים חשבון עם האימייל הזה. עברי ללשונית "התחברות".';
  }
  if (lower.includes('password should be at least')) {
    return 'הסיסמה חייבת להכיל לפחות 6 תווים.';
  }
  if (lower.includes('invalid email') || lower.includes('unable to validate email')) {
    return 'כתובת האימייל לא תקינה.';
  }
  if (lower.includes('rate limit') || lower.includes('too many requests')) {
    return 'יותר מדי ניסיונות כרגע. המתיני רגע ונסי שוב.';
  }
  return message;
}

export function AuthGate({ theme, onToggleTheme, onSignIn, onSignUp }: AuthGateProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setInfo(null);
    try {
      if (mode === 'signin') {
        await onSignIn(email.trim(), password);
      } else {
        await onSignUp(email.trim(), password);
        setInfo('החשבון נוצר! אם נדרש אימות מייל, בדקי את תיבת הדואר והתחברי.');
      }
      setPassword('');
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'שגיאה בהתחברות, נסי שוב.';
      setError(translateAuthError(raw));
    } finally {
      setBusy(false);
    }
  };

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  return (
    <div
      className="app-shell flex flex-col justify-center px-5 py-10"
      style={{ paddingBottom: '40px' }}
    >
      <div className="mb-6 flex justify-end">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label="החלף ערכת צבעים"
          className="flex h-9 w-9 items-center justify-center rounded-full"
          style={{
            backgroundColor: 'var(--bg-card)',
            color: 'var(--text-secondary)',
            border: '1px solid var(--border-subtle)',
          }}
        >
          {isDark ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>

      <div className="ios-card mx-auto w-full max-w-[380px] p-6">
        <div className="mb-6 flex flex-col items-center text-center">
          <div
            className="mb-3 flex h-14 w-14 items-center justify-center rounded-[20px] shadow-sm"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
          >
            <Lock size={24} strokeWidth={2} />
          </div>
          <h1 className="text-[26px] font-bold tracking-tight">DayToDay</h1>
          <p className="mt-1 text-[14px]" style={{ color: 'var(--text-secondary)' }}>
            היומן האישי של יאנה • חיבור מאובטח ופרטי
          </p>
        </div>

        <div
          className="mb-4 grid grid-cols-2 gap-1 rounded-2xl p-1"
          style={{ backgroundColor: 'var(--bg-subtle)' }}
        >
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError(null);
              setInfo(null);
            }}
            className="rounded-xl py-2 text-[14px] font-medium"
            style={{
              backgroundColor: mode === 'signin' ? 'var(--bg-card)' : 'transparent',
              color: mode === 'signin' ? 'var(--text-primary)' : 'var(--text-secondary)',
              boxShadow: mode === 'signin' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            התחברות
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError(null);
              setInfo(null);
            }}
            className="rounded-xl py-2 text-[14px] font-medium"
            style={{
              backgroundColor: mode === 'signup' ? 'var(--bg-card)' : 'transparent',
              color: mode === 'signup' ? 'var(--text-primary)' : 'var(--text-secondary)',
              boxShadow: mode === 'signup' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none',
            }}
          >
            יצירת משתמש
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div>
            <label
              className="mb-1 block text-[13px] font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              אימייל
            </label>
            <input
              type="email"
              dir="ltr"
              className="ios-input text-left"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div>
            <label
              className="mb-1 block text-[13px] font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              סיסמה
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                dir="ltr"
                className="ios-input pl-11 text-left"
                placeholder="לפחות 6 תווים"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'הסתר סיסמה' : 'הצג סיסמה'}
                className="absolute top-1/2 left-3 -translate-y-1/2 p-1"
                style={{ color: 'var(--text-tertiary)' }}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <p
              className="rounded-xl px-3 py-2 text-[13px]"
              style={{ backgroundColor: 'rgba(255, 59, 48, 0.12)', color: 'var(--danger)' }}
            >
              {error}
            </p>
          )}

          {info && (
            <p
              className="rounded-xl px-3 py-2 text-[13px]"
              style={{ backgroundColor: 'var(--workout-soft)', color: 'var(--workout-dot)' }}
            >
              {info}
            </p>
          )}

          <button
            type="submit"
            disabled={busy}
            className="mt-2 h-12 w-full rounded-2xl text-[16px] font-semibold disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
          >
            {busy ? 'רגע אחד...' : mode === 'signin' ? 'כניסה ליומן' : 'יצירת חשבון חדש'}
          </button>
        </form>

        <div
          className="mt-5 flex items-center justify-center gap-1.5 text-[12px]"
          style={{ color: 'var(--text-tertiary)' }}
        >
          <ShieldCheck size={14} />
          <span>המכשיר יזכור אותך ואת צבעי התצוגה אוטומטית</span>
        </div>
      </div>
    </div>
  );
}
