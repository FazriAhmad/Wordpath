function normalize(s: string): string {
  return s.trim().toLowerCase().replace(/\s+/g, "");
}

// Terima ketikan yang cocok sama word ATAU reading (termasuk varian yang dipisah "/", "、", ",").
// Bahasa-agnostik dengan sengaja: untuk Jepang biasanya user ngetik reading (hiragana),
// untuk Inggris user ngetik word-nya sendiri (reading di sana IPA, ponytail: tidak divalidasi
// karena orang tidak ngetik simbol IPA — cek reading tetap jalan tapi praktis tidak pernah match).
export function checkWrittenAnswer(input: string, card: { word: string; reading: string | null }): boolean {
  const n = normalize(input);
  if (!n) return false;

  const candidates = [card.word, ...(card.reading ? card.reading.split(/[/、,]/) : [])];
  return candidates.some((c) => normalize(c) === n);
}
