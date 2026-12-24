import type { DayTotal, StudyEntry, SubjectTotal } from '../types/study';

export const STORAGE_KEY_ENTRIES = 'folio_study_entries_v1';
export const STORAGE_KEY_GOAL = 'folio_daily_goal_v1';
export const DEFAULT_DAILY_GOAL = 3.0;
export const BASELINE_BEST_STREAK = 14;
export const DEFAULT_SUBJECT_SUGGESTIONS = [
  'Algorithms',
  'System Design',
  'Linear Algebra',
  'Reading',
];

export function getLocalIsoDate(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function parseIsoDate(isoStr: string): Date | null {
  const parts = isoStr.split('-');
  if (parts.length !== 3) return null;
  const year = Number(parts[0]);
  const month = Number(parts[1]);
  const day = Number(parts[2]);
  if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day)) {
    return null;
  }
  const date = new Date(year, month - 1, day);
  if (Number.isNaN(date.getTime())) return null;
  return date;
}

export function offsetIsoDate(baseIso: string, deltaDays: number): string {
  const base = parseIsoDate(baseIso) ?? new Date();
  const d = new Date(base);
  d.setDate(d.getDate() + deltaDays);
  return getLocalIsoDate(d);
}

export function formatShortDate(isoStr: string): string {
  const date = parseIsoDate(isoStr);
  if (!date) return isoStr;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function formatHeaderDate(isoStr: string): string {
  const date = parseIsoDate(isoStr);
  if (!date) return isoStr;
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatEntryHours(hours: number): string {
  const n = Number(hours);
  if (!Number.isFinite(n)) return '0.0h';
  if (Number.isInteger(n)) return `${n.toFixed(1)}h`;
  return `${Number(n.toFixed(2))}h`;
}

export function createSeedEntries(todayIso: string): StudyEntry[] {
  return [
    {
      id: 'seed-1',
      date: todayIso,
      subject: 'Algorithms',
      hours: 1.5,
      note: 'Worked through Dijkstra priority queue edge cases and drew out two shortest-path proofs.',
    },
    {
      id: 'seed-2',
      date: todayIso,
      subject: 'System Design',
      hours: 1.0,
      note: 'Sketched write-ahead log compaction tradeoffs for append-only local storage engines.',
    },
    {
      id: 'seed-3',
      date: offsetIsoDate(todayIso, -1),
      subject: 'Linear Algebra',
      hours: 3.25,
      note: 'Finished eigenvalues problem set; geometric intuition for SVD finally clicked.',
    },
    {
      id: 'seed-4',
      date: offsetIsoDate(todayIso, -2),
      subject: 'Reading',
      hours: 2.0,
      note: 'Read two chapters of Designing Data-Intensive Applications on replication lag.',
    },
    {
      id: 'seed-5',
      date: offsetIsoDate(todayIso, -3),
      subject: 'Algorithms',
      hours: 3.0,
      note: 'Timed 45-minute dynamic programming drills on interval scheduling.',
    },
    {
      id: 'seed-6',
      date: offsetIsoDate(todayIso, -4),
      subject: 'System Design',
      hours: 2.25,
      note: 'Reviewed consistent hashing ring rebalancing and virtual node distribution.',
    },
    {
      id: 'seed-7',
      date: offsetIsoDate(todayIso, -5),
      subject: 'Reading',
      hours: 2.5,
      note: 'Annotated notes on B-tree page splits and write amplification.',
    },
  ];
}

export function safeGetStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetStorage(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function loadEntries(todayIso: string): StudyEntry[] {
  const raw = safeGetStorage(STORAGE_KEY_ENTRIES);
  if (raw === null) {
    const seed = createSeedEntries(todayIso);
    safeSetStorage(STORAGE_KEY_ENTRIES, JSON.stringify(seed));
    return seed;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter(
        (item): item is StudyEntry =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as StudyEntry).id === 'string' &&
          typeof (item as StudyEntry).date === 'string' &&
          typeof (item as StudyEntry).subject === 'string' &&
          Number.isFinite(Number((item as StudyEntry).hours)) &&
          Number((item as StudyEntry).hours) > 0,
      ).map((item) => ({
        id: item.id,
        date: item.date,
        subject: item.subject.trim(),
        hours: Number(item.hours),
        note: typeof item.note === 'string' ? item.note : '',
      }));
    }
  } catch {
    // Fall back to seed entries if stored JSON is corrupted
  }
  const seed = createSeedEntries(todayIso);
  safeSetStorage(STORAGE_KEY_ENTRIES, JSON.stringify(seed));
  return seed;
}

export function saveEntries(entries: StudyEntry[]): boolean {
  return safeSetStorage(STORAGE_KEY_ENTRIES, JSON.stringify(entries));
}

export function loadDailyGoal(): number {
  const raw = safeGetStorage(STORAGE_KEY_GOAL);
  if (!raw) return DEFAULT_DAILY_GOAL;
  const parsed = Number.parseFloat(raw);
  if (!Number.isFinite(parsed) || parsed < 0.5 || parsed > 16) {
    return DEFAULT_DAILY_GOAL;
  }
  return parsed;
}

export function saveDailyGoal(goal: number): boolean {
  return safeSetStorage(STORAGE_KEY_GOAL, String(goal));
}

export function getLast7Days(todayIso: string): Array<{ iso: string; label: string; shortDate: string; isToday: boolean }> {
  const base = parseIsoDate(todayIso) ?? new Date();
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(base);
    d.setDate(base.getDate() - i);
    const iso = getLocalIsoDate(d);
    days.push({
      iso,
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      shortDate: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
      isToday: iso === todayIso,
    });
  }
  return days;
}

export function computeCurrentStreak(entries: StudyEntry[], todayIso: string): number {
  const datesWithStudy = new Set(entries.filter((e) => e.hours > 0).map((e) => e.date));
  let streak = 0;
  for (let i = 0; i < 3650; i++) {
    const iso = offsetIsoDate(todayIso, -i);
    if (datesWithStudy.has(iso)) {
      streak++;
    } else {
      break;
    }
  }
  return streak;
}

export function computeLongestStreak(entries: StudyEntry[]): number {
  const sortedDates = Array.from(
    new Set(entries.filter((e) => e.hours > 0).map((e) => e.date)),
  ).sort();
  if (sortedDates.length === 0) return 0;

  let longest = 1;
  let running = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const prev = sortedDates[i - 1];
    const curr = sortedDates[i];
    if (offsetIsoDate(prev, 1) === curr) {
      running++;
      if (running > longest) longest = running;
    } else {
      running = 1;
    }
  }
  return longest;
}

export function computeWeeklyDayTotals(
  entries: StudyEntry[],
  todayIso: string,
  dailyGoal: number,
): DayTotal[] {
  const days = getLast7Days(todayIso);
  const hoursByDate = new Map<string, number>();
  for (const entry of entries) {
    hoursByDate.set(entry.date, (hoursByDate.get(entry.date) ?? 0) + entry.hours);
  }
  return days.map((day) => {
    const hours = Number((hoursByDate.get(day.iso) ?? 0).toFixed(2));
    return {
      ...day,
      hours,
      metGoal: hours >= dailyGoal && hours > 0,
    };
  });
}

export function computeSubjectBreakdown(entries: StudyEntry[], todayIso: string): SubjectTotal[] {
  const last7Set = new Set(getLast7Days(todayIso).map((d) => d.iso));
  const bySubject = new Map<string, number>();
  for (const entry of entries) {
    if (!last7Set.has(entry.date)) continue;
    bySubject.set(entry.subject, (bySubject.get(entry.subject) ?? 0) + entry.hours);
  }

  const sorted = Array.from(bySubject.entries()).sort((a, b) => b[1] - a[1]);
  const total = sorted.reduce((sum, [, hrs]) => sum + hrs, 0);
  if (total === 0) return [];

  return sorted.map(([subject, hours]) => ({
    subject,
    hours: Number(hours.toFixed(2)),
    percentage: Math.round((hours / total) * 100),
  }));
}
