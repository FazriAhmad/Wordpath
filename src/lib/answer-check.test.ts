import assert from "node:assert";
import { checkWrittenAnswer } from "./answer-check";

const kanjiCard = { word: "食べる", reading: "たべる" };
assert.strictEqual(checkWrittenAnswer("たべる", kanjiCard), true);
assert.strictEqual(checkWrittenAnswer("  たべる  ", kanjiCard), true, "trim whitespace");
assert.strictEqual(checkWrittenAnswer("食べる", kanjiCard), true, "kanji itself juga diterima");
assert.strictEqual(checkWrittenAnswer("のむ", kanjiCard), false);

const multiReadingCard = { word: "良い", reading: "よい / いい" };
assert.strictEqual(checkWrittenAnswer("よい", multiReadingCard), true, "varian pertama");
assert.strictEqual(checkWrittenAnswer("いい", multiReadingCard), true, "varian kedua");

const englishCard = { word: "eat", reading: "/iːt/" };
assert.strictEqual(checkWrittenAnswer("eat", englishCard), true);
assert.strictEqual(checkWrittenAnswer("EAT", englishCard), true, "case-insensitive");
assert.strictEqual(checkWrittenAnswer("drink", englishCard), false);

assert.strictEqual(checkWrittenAnswer("", kanjiCard), false, "input kosong selalu salah");
assert.strictEqual(checkWrittenAnswer("   ", kanjiCard), false);

console.log("answer-check.test.ts OK");
