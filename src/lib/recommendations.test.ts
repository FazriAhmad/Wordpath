import assert from "node:assert";
import { recommendCards, scoreCard, weakTags, type RecommendableCard } from "./recommendations";

const now = new Date("2026-08-16T00:00:00Z");
const yesterday = new Date("2026-08-15T00:00:00Z");
const tomorrow = new Date("2026-08-17T00:00:00Z");

// kartu baru (belum pernah dipelajari) selalu due -> skor tinggi
{
  const card: RecommendableCard = { id: "a", tags: [], progress: null };
  assert.strictEqual(scoreCard(card, now), 40 + 15);
}

// kartu mastery penuh & tidak due -> skor rendah
{
  const card: RecommendableCard = {
    id: "b",
    tags: [],
    progress: { mastery: 5, correctCount: 10, incorrectCount: 0, nextReview: tomorrow },
  };
  assert.strictEqual(scoreCard(card, now), 0);
}

// kartu due dengan riwayat lebih banyak salah -> skor lebih tinggi dari yang jarang salah
{
  const oftenWrong: RecommendableCard = {
    id: "c",
    tags: [],
    progress: { mastery: 1, correctCount: 1, incorrectCount: 3, nextReview: yesterday },
  };
  const rarelyWrong: RecommendableCard = {
    id: "d",
    tags: [],
    progress: { mastery: 1, correctCount: 3, incorrectCount: 1, nextReview: yesterday },
  };
  assert.ok(scoreCard(oftenWrong, now) > scoreCard(rarelyWrong, now));
}

// recommendCards urut dari skor tertinggi ke terendah
{
  const cards: RecommendableCard[] = [
    { id: "low", tags: [], progress: { mastery: 5, correctCount: 5, incorrectCount: 0, nextReview: tomorrow } },
    { id: "high", tags: [], progress: null },
  ];
  const result = recommendCards(cards, now);
  assert.deepStrictEqual(result.map((c) => c.id), ["high", "low"]);
}

// weakTags: tag pada kartu yang sering salah lebih diprioritaskan, kartu tanpa progress diabaikan
{
  const cards: RecommendableCard[] = [
    { id: "a", tags: ["verb", "daily"], progress: { mastery: 0, correctCount: 0, incorrectCount: 3, nextReview: now } },
    { id: "b", tags: ["noun"], progress: { mastery: 5, correctCount: 5, incorrectCount: 0, nextReview: now } },
    { id: "c", tags: [], progress: null },
  ];
  const result = weakTags(cards);
  assert.deepStrictEqual(result, [
    ["verb", 3],
    ["daily", 3],
  ]);
}

console.log("recommendations.test.ts OK");
