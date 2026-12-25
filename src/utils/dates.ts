export const HEBREW_DAYS_SHORT = ['א׳', 'ב׳', 'ג׳', 'ד׳', 'ה׳', 'ו׳', 'ש׳'];
export const HEBREW_DAYS_FULL = [
  'יום ראשון',
  'יום שני',
  'יום שלישי',
  'יום רביעי',
  'יום חמישי',
  'יום שישי',
  'יום שבת',
];

export const HEBREW_MONTHS = [
  'ינואר',
  'פברואר',
  'מרץ',
  'אפריל',
  'מאי',
  'יוני',
  'יולי',
  'אוגוסט',
  'ספטמבר',
  'אוקטובר',
  'נובמבר',
  'דצמבר',
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function toISODate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function parseISODate(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayISO(): string {
  return toISODate(new Date());
}

export function getNowTime(): string {
  const now = new Date();
  return `${pad2(now.getHours())}:${pad2(now.getMinutes())}`;
}

export function addDays(iso: string, delta: number): string {
  const d = parseISODate(iso);
  d.setDate(d.getDate() + delta);
  return toISODate(d);
}

export function getStartOfWeekISO(iso: string): string {
  const d = parseISODate(iso);
  // Israel week starts on Sunday (0)
  d.setDate(d.getDate() - d.getDay());
  return toISODate(d);
}

export function getWeekDaysISO(referenceISO: string): string[] {
  const start = getStartOfWeekISO(referenceISO);
  return Array.from({ length: 7 }, (_, i) => addDays(start, i));
}

export function formatHebrewHeader(iso: string): string {
  const today = getTodayISO();
  const yesterday = addDays(today, -1);
  const tomorrow = addDays(today, 1);

  if (iso === today) return 'היום';
  if (iso === yesterday) return 'אתמול';
  if (iso === tomorrow) return 'מחר';

  const d = parseISODate(iso);
  return HEBREW_DAYS_FULL[d.getDay()];
}

export function formatHebrewDate(iso: string): string {
  const d = parseISODate(iso);
  return `${d.getDate()} ב${HEBREW_MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function formatShortDate(iso: string): string {
  const d = parseISODate(iso);
  return `${d.getDate()} ב${HEBREW_MONTHS[d.getMonth()]}`;
}

export function formatDayName(iso: string): string {
  return HEBREW_DAYS_FULL[parseISODate(iso).getDay()];
}

export function getDayShortLabel(iso: string): string {
  return HEBREW_DAYS_SHORT[parseISODate(iso).getDay()];
}

export function getDayNumber(iso: string): number {
  return parseISODate(iso).getDate();
}

export function getMonthGrid(year: number, monthIndex: number): (string | null)[] {
  const firstDay = new Date(year, monthIndex, 1);
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const leadingEmpty = firstDay.getDay();
  const cells: (string | null)[] = [];

  for (let i = 0; i < leadingEmpty; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(toISODate(new Date(year, monthIndex, d)));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

/**
 * Parses either "MM:SS" (e.g. "26:30") or plain minutes (e.g. "45" or "26.5") into total seconds.
 */
export function parseDurationToSeconds(raw: string): number | undefined {
  const cleaned = raw.trim();
  if (!cleaned) return undefined;

  if (cleaned.includes(':')) {
    const parts = cleaned.split(':').map((p) => Number(p.trim()));
    if (parts.length === 2 && parts.every((n) => Number.isFinite(n) && n >= 0)) {
      const total = Math.round(parts[0] * 60 + parts[1]);
      return total > 0 ? total : undefined;
    }
    return undefined;
  }

  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  return Math.round(num * 60);
}

/**
 * Parses "MM:SS" (e.g. "5:20") or decimal minutes (e.g. "5.5") into decimal min/km.
 */
export function parsePaceInput(raw: string): number | undefined {
  const cleaned = raw.trim();
  if (!cleaned) return undefined;

  if (cleaned.includes(':')) {
    const [mStr, sStr] = cleaned.split(':');
    const m = Number(mStr);
    const s = Number(sStr);
    if (Number.isFinite(m) && Number.isFinite(s) && m >= 0 && s >= 0 && s < 60) {
      const val = m + s / 60;
      return val > 0 ? Number(val.toFixed(2)) : undefined;
    }
    return undefined;
  }

  const num = Number(cleaned);
  if (!Number.isFinite(num) || num <= 0) return undefined;
  return Number(num.toFixed(2));
}

export function calculatePaceFromSeconds(
  distanceKm?: number,
  durationSeconds?: number
): number | undefined {
  if (!distanceKm || !durationSeconds || distanceKm <= 0 || durationSeconds <= 0) {
    return undefined;
  }
  return Number((durationSeconds / 60 / distanceKm).toFixed(2));
}

export function formatDuration(durationMinutes: number, durationSeconds?: number): string {
  if (durationSeconds && durationSeconds > 0 && durationSeconds % 60 !== 0) {
    const mins = Math.floor(durationSeconds / 60);
    const secs = durationSeconds % 60;
    return `${mins}:${pad2(secs)} דק׳`;
  }
  return `${durationMinutes} דק׳`;
}

export function formatDurationInput(durationMinutes: number, durationSeconds?: number): string {
  if (durationSeconds && durationSeconds > 0 && durationSeconds % 60 !== 0) {
    const mins = Math.floor(durationSeconds / 60);
    const secs = durationSeconds % 60;
    return `${mins}:${pad2(secs)}`;
  }
  return String(durationMinutes);
}

export function formatPace(paceMinPerKm?: number): string {
  if (!paceMinPerKm || !Number.isFinite(paceMinPerKm) || paceMinPerKm <= 0) {
    return '—';
  }
  const totalSeconds = Math.round(paceMinPerKm * 60);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${pad2(seconds)}`;
}

export function createId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) return 'בוקר טוב';
  if (hour >= 12 && hour < 17) return 'צהריים טובים';
  if (hour >= 17 && hour < 21) return 'ערב טוב';
  return 'לילה טוב';
}
