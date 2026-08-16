function normalizeText(s: string): string {
  return s.replace(/\s+/g, "").toLowerCase().replace(/[。、！？.,!?]/g, "");
}

export function similarity(a: string, b: string): number {
  const na = normalizeText(a);
  const nb = normalizeText(b);
  if (!na || !nb) return 0;
  if (na === nb) return 1;
  if (na.includes(nb) || nb.includes(na)) return 0.85;

  const setA = new Set(na);
  const setB = new Set(nb);
  let overlap = 0;
  setA.forEach((c) => {
    if (setB.has(c)) overlap++;
  });
  return overlap / Math.max(setA.size, setB.size);
}

// Skor gabungan: seberapa mirip ucapan sama target (70%) + confidence dari speech recognition (30%),
// plus sedikit bonus kalau kemiripannya sudah lumayan tinggi.
export function scorePronunciation(transcript: string, targets: string[], confidence: number): number {
  let best = 0;
  for (const t of targets) best = Math.max(best, similarity(transcript, t));
  return Math.min(1, best * 0.7 + confidence * 0.3 + (best > 0.5 ? 0.15 : 0));
}
