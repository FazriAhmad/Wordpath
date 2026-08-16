import assert from "node:assert";
import { similarity, scorePronunciation } from "./similarity";

assert.strictEqual(similarity("たべる", "たべる"), 1, "identik = 1");
assert.strictEqual(similarity("", "たべる"), 0, "kosong = 0");
assert.strictEqual(similarity("たべる、", "たべる"), 1, "tanda baca diabaikan");
assert.strictEqual(similarity("Eat", "eat"), 1, "case-insensitive");
assert.strictEqual(similarity("たべる", "のむ"), 0, "tidak ada overlap huruf = 0");

// substring dianggap dekat (0.85), bukan sempurna
assert.strictEqual(similarity("たべ", "たべる"), 0.85);

// confidence rendah + kemiripan tinggi tetap dorong skor naik lewat overlap huruf
{
  const s = scorePronunciation("たべる", ["たべる"], 0.9);
  assert.ok(s >= 0.95, `expected high score, got ${s}`);
}

// ucapan meleset total -> skor rendah walau confidence tinggi
{
  const s = scorePronunciation("さようなら", ["たべる"], 0.9);
  assert.ok(s < 0.6, `expected low score, got ${s}`);
}

// skor tidak pernah melebihi 1
{
  const s = scorePronunciation("たべる", ["たべる", "たべる"], 1);
  assert.ok(s <= 1);
}

console.log("similarity.test.ts OK");
