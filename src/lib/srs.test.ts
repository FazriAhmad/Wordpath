import assert from "node:assert";
import { createDefaultSRSState, isDue, rateCard } from "./srs";

const now = new Date("2026-01-01T00:00:00Z");

// "again" mereset repetisi & interval, turunkan mastery/ease
{
  const state = { ...createDefaultSRSState(), repetitions: 3, interval: 10, mastery: 3, easeFactor: 2.5 };
  const r = rateCard(state, "again", now);
  assert.strictEqual(r.repetitions, 0);
  assert.strictEqual(r.interval, 0);
  assert.strictEqual(r.mastery, 2);
  assert.strictEqual(r.easeFactor, 2.3);
  assert.strictEqual(r.nextReview.getTime(), now.getTime());
}

// kartu baru dinilai "good" -> interval 1 hari, mastery belum naik (repetitions < 2)
{
  const r = rateCard(createDefaultSRSState(), "good", now);
  assert.strictEqual(r.interval, 1);
  assert.strictEqual(r.repetitions, 1);
  assert.strictEqual(r.mastery, 0);
  assert.strictEqual(r.nextReview.getTime(), now.getTime() + 24 * 60 * 60 * 1000);
}

// repetisi ke-3 "easy" pakai formula interval * ease * 1.3, ease dan mastery naik
{
  const state = { ...createDefaultSRSState(), repetitions: 2, interval: 3, easeFactor: 2.5, mastery: 1 };
  const r = rateCard(state, "easy", now);
  assert.strictEqual(r.interval, Math.round(3 * 2.5 * 1.3 * 10) / 10);
  assert.strictEqual(r.mastery, 2);
  assert.ok(r.easeFactor > 2.5);
}

// isDue
assert.strictEqual(isDue(new Date("2025-12-31T00:00:00Z"), now), true);
assert.strictEqual(isDue(new Date("2026-01-02T00:00:00Z"), now), false);

console.log("srs.test.ts OK");
