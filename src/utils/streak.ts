import { format, subDays, startOfDay, addDays, getDay } from 'date-fns';
import type { ActivityEntry } from '../store/useUserStore';

export const RESERVED_ROUTES = new Set([
  'problems',
  'topics',
  'formulas',
  'dashboard',
  'leaderboard',
  'profile',
  'login',
  'signup',
  'settings',
  'about',
  'api',
  'terms',
  'privacy',
]);

export function normalizeUsername(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '')
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 30);
}

export function isValidUsernameFormat(username: string): boolean {
  if (username.length < 3 || username.length > 30) return false;
  if (RESERVED_ROUTES.has(username)) return false;
  return /^[a-z0-9][a-z0-9_-]*[a-z0-9]$/.test(username) || /^[a-z0-9]{3}$/.test(username);
}

export function deriveDefaultUsername(displayName?: string | null, uid?: string): string {
  const fromName = normalizeUsername(displayName || '');
  if (isValidUsernameFormat(fromName)) return fromName;
  if (uid) {
    const fallback = normalizeUsername(`user${uid.slice(0, 8)}`);
    if (isValidUsernameFormat(fallback)) return fallback;
  }
  return 'learner';
}

export function getActiveUsername(
  authUser: { displayName?: string | null; uid?: string } | null,
  storedUsername?: string | null
): string | null {
  if (!authUser) return null;
  const clean = normalizeUsername(storedUsername || '');
  if (isValidUsernameFormat(clean)) return clean;
  return deriveDefaultUsername(authUser.displayName, authUser.uid);
}

export function parseActivityLog(raw: unknown): ActivityEntry[] {
  if (Array.isArray(raw)) {
    return raw.filter(
      (entry): entry is ActivityEntry =>
        !!entry &&
        typeof entry.date === 'string' &&
        /^\d{4}-\d{2}-\d{2}$/.test(entry.date) &&
        typeof entry.count === 'number' &&
        entry.count >= 0
    );
  }
  if (typeof raw === 'string' && raw.trim().length > 0) {
    try {
      const parsed = JSON.parse(raw);
      return parseActivityLog(parsed);
    } catch {
      return [];
    }
  }
  return [];
}

/** Merge two activity logs by date, keeping the higher count per day and sorting chronologically. */
export function mergeActivityLogs(a: ActivityEntry[], b: ActivityEntry[]): ActivityEntry[] {
  const map = new Map<string, number>();
  for (const entry of [...a, ...b]) {
    if (!entry || typeof entry.date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
      continue;
    }
    if (typeof entry.count !== 'number' || entry.count <= 0) continue;
    map.set(entry.date, Math.max(map.get(entry.date) ?? 0, Math.floor(entry.count)));
  }
  return Array.from(map.entries())
    .sort(([d1], [d2]) => d1.localeCompare(d2))
    .map(([date, count]) => ({ date, count }));
}

export interface StreakStats {
  totalContributions: number;
  activeDays: number;
  currentStreak: number;
  longestStreak: number;
  countMap: Map<string, number>;
}

export function computeStreakStats(activityLog: ActivityEntry[]): StreakStats {
  const countMap = new Map<string, number>();
  for (const entry of activityLog) {
    if (!entry || !entry.date || entry.count <= 0) continue;
    countMap.set(entry.date, (countMap.get(entry.date) ?? 0) + entry.count);
  }

  const today = startOfDay(new Date());
  const oneYearAgo = subDays(today, 364);
  const minKey = format(oneYearAgo, 'yyyy-MM-dd');
  // Allow +1 day so previously logged UTC ISO dates ahead of local time still count today
  const maxKey = format(addDays(today, 1), 'yyyy-MM-dd');

  let totalContributions = 0;
  let activeDays = 0;
  const activeDates: string[] = [];

  for (const [dateStr, count] of countMap.entries()) {
    if (count > 0) {
      activeDates.push(dateStr);
      if (dateStr >= minKey && dateStr <= maxKey) {
        totalContributions += count;
        activeDays += 1;
      }
    }
  }

  activeDates.sort();

  // Longest streak across recorded history
  let longestStreak = 0;
  let running = 0;
  let prevTime: number | null = null;

  for (const dateStr of activeDates) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const current = new Date(y, m - 1, d).getTime();
    if (prevTime !== null) {
      const diffDays = Math.round((current - prevTime) / (1000 * 60 * 60 * 24));
      running = diffDays === 1 ? running + 1 : 1;
    } else {
      running = 1;
    }
    if (running > longestStreak) longestStreak = running;
    prevTime = current;
  }

  // Current streak (counting back from today; if today is empty, allow yesterday)
  let currentStreak = 0;
  let cursor = today;
  const todayKey = format(cursor, 'yyyy-MM-dd');
  if (!countMap.get(todayKey)) {
    cursor = subDays(today, 1);
  }
  while (countMap.get(format(cursor, 'yyyy-MM-dd'))) {
    currentStreak += 1;
    cursor = subDays(cursor, 1);
  }

  return {
    totalContributions,
    activeDays,
    currentStreak,
    longestStreak,
    countMap,
  };
}

export interface HeatmapCell {
  date: string;
  label: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
  isFuture: boolean;
}

export interface HeatmapWeek {
  cells: HeatmapCell[];
  monthLabel?: string;
}

function getIntensityLevel(count: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0) return 0;
  if (count <= 2) return 1;
  if (count <= 5) return 2;
  if (count <= 9) return 3;
  return 4;
}

export function buildHeatmapGrid(activityLog: ActivityEntry[], weeks = 53): {
  grid: HeatmapWeek[];
  stats: StreakStats;
} {
  const stats = computeStreakStats(activityLog);
  const today = startOfDay(new Date());
  const todayDow = getDay(today); // 0 = Sun, 6 = Sat
  // Align end of final column to Saturday of current week
  const endDate = addDays(today, 6 - todayDow);
  const startDate = subDays(endDate, weeks * 7 - 1);

  const grid: HeatmapWeek[] = [];
  const todayKey = format(today, 'yyyy-MM-dd');
  const tomorrowKey = format(addDays(today, 1), 'yyyy-MM-dd');
  const tomorrowUtcAheadCount = stats.countMap.get(tomorrowKey) ?? 0;
  let lastMonth = -1;
  let lastLabelWeek = -99;

  for (let w = 0; w < weeks; w++) {
    const cells: HeatmapCell[] = [];
    let monthLabel: string | undefined;

    for (let d = 0; d < 7; d++) {
      const date = addDays(startDate, w * 7 + d);
      const key = format(date, 'yyyy-MM-dd');
      const isFuture = date.getTime() > today.getTime();
      const baseCount = isFuture ? 0 : stats.countMap.get(key) ?? 0;
      // Fold any legacy UTC-ahead (+1 day) entry onto today so it always shows visibly
      const count = key === todayKey ? baseCount + tomorrowUtcAheadCount : baseCount;

      // Label each month when entering a new month, leaving at least 2 columns gap to prevent overlap (e.g. "DecJan")
      if (d === 0 || date.getDate() === 1) {
        const m = date.getMonth();
        if (m !== lastMonth) {
          if (w - lastLabelWeek >= 2) {
            monthLabel = format(date, 'MMM');
            lastLabelWeek = w;
          }
          lastMonth = m;
        }
      }

      cells.push({
        date: key,
        label: format(date, 'MMM d, yyyy'),
        count,
        level: getIntensityLevel(count),
        isFuture,
      });
    }

    grid.push({ cells, monthLabel });
  }

  return { grid, stats };
}
