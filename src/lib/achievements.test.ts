import assert from "node:assert";
import { checkNewlyUnlocked } from "./achievements";

const baseStats = { cardsStudied: 0, masteredCards: 0, currentStreak: 0, level: 1, isFirstReview: false };

// review pertama -> cuma "first-session" yang unlock
{
  const unlocked = checkNewlyUnlocked({ ...baseStats, isFirstReview: true }, new Set());
  assert.deepStrictEqual(unlocked.map((a) => a.id), ["first-session"]);
}

// sudah punya "first-session", cardsStudied capai 10 -> hanya "cards-10" yang baru
{
  const unlocked = checkNewlyUnlocked({ ...baseStats, cardsStudied: 10 }, new Set(["first-session"]));
  assert.deepStrictEqual(unlocked.map((a) => a.id), ["cards-10"]);
}

// streak 7 memenuhi juga syarat streak_3 tapi keduanya independen, dua-duanya unlock kalau belum pernah
{
  const unlocked = checkNewlyUnlocked({ ...baseStats, currentStreak: 7 }, new Set());
  assert.deepStrictEqual(
    unlocked.map((a) => a.id).sort(),
    ["streak-3", "streak-7"],
  );
}

// yang sudah unlock tidak muncul lagi walau kondisinya masih terpenuhi
{
  const unlocked = checkNewlyUnlocked({ ...baseStats, currentStreak: 7 }, new Set(["streak-3", "streak-7"]));
  assert.deepStrictEqual(unlocked, []);
}

console.log("achievements.test.ts OK");
