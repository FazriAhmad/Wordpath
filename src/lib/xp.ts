import type { SRSRating } from "./srs";

export const XP_PER_LEVEL = 200;

export const XP_REWARD: Record<SRSRating, number> = {
  again: 2,
  hard: 5,
  good: 10,
  easy: 15,
};

export function xpForLevel(level: number): number {
  return level * XP_PER_LEVEL;
}

export function levelFromXp(totalXp: number): { level: number; xp: number; xpToNextLevel: number } {
  let level = 1;
  let remaining = totalXp;
  while (remaining >= xpForLevel(level)) {
    remaining -= xpForLevel(level);
    level++;
  }
  return { level, xp: remaining, xpToNextLevel: xpForLevel(level) };
}

// ponytail: streak day boundary pakai UTC, bukan timezone lokal user (belum ada field timezone di User)
function dateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export interface StreakState {
  currentStreak: number;
  longestStreak: number;
  lastStudyDate: Date;
}

export function nextStreakState(
  lastStudyDate: Date | null,
  currentStreak: number,
  longestStreak: number,
  now = new Date(),
): StreakState {
  const todayKey = dateKey(now);
  const lastKey = lastStudyDate ? dateKey(lastStudyDate) : null;

  if (lastKey === todayKey) {
    return { currentStreak, longestStreak, lastStudyDate: lastStudyDate as Date };
  }

  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const isConsecutive = lastKey === dateKey(yesterday);

  const streak = isConsecutive ? currentStreak + 1 : 1;
  return {
    currentStreak: streak,
    longestStreak: Math.max(longestStreak, streak),
    lastStudyDate: now,
  };
}
