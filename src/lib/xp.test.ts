import assert from "node:assert";
import { levelFromXp, nextStreakState, xpForLevel } from "./xp";

// level naik tiap 200 XP kumulatif (level 1 butuh 200, level 2 butuh 400, dst.)
assert.deepStrictEqual(levelFromXp(0), { level: 1, xp: 0, xpToNextLevel: 200 });
assert.deepStrictEqual(levelFromXp(150), { level: 1, xp: 150, xpToNextLevel: 200 });
assert.deepStrictEqual(levelFromXp(200), { level: 2, xp: 0, xpToNextLevel: 400 });
assert.deepStrictEqual(levelFromXp(250), { level: 2, xp: 50, xpToNextLevel: 400 });
assert.strictEqual(xpForLevel(3), 600);

const today = new Date("2026-08-15T10:00:00Z");

// belum pernah belajar -> streak mulai dari 1
{
  const r = nextStreakState(null, 0, 0, today);
  assert.strictEqual(r.currentStreak, 1);
  assert.strictEqual(r.longestStreak, 1);
}

// sudah belajar hari yang sama -> tidak berubah (idempotent, boleh dipanggil berkali-kali per hari)
{
  const r = nextStreakState(today, 5, 5, today);
  assert.strictEqual(r.currentStreak, 5);
  assert.strictEqual(r.longestStreak, 5);
}

// belajar kemarin -> streak lanjut +1
{
  const yesterday = new Date("2026-08-14T10:00:00Z");
  const r = nextStreakState(yesterday, 5, 5, today);
  assert.strictEqual(r.currentStreak, 6);
  assert.strictEqual(r.longestStreak, 6);
}

// bolong 2 hari -> streak reset ke 1, longestStreak tidak turun
{
  const twoDaysAgo = new Date("2026-08-13T10:00:00Z");
  const r = nextStreakState(twoDaysAgo, 5, 10, today);
  assert.strictEqual(r.currentStreak, 1);
  assert.strictEqual(r.longestStreak, 10);
}

console.log("xp.test.ts OK");
