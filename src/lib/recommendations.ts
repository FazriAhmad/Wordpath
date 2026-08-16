export interface CardProgressLike {
  mastery: number;
  correctCount: number;
  incorrectCount: number;
  nextReview: Date;
}

export interface RecommendableCard {
  id: string;
  tags: string[];
  progress: CardProgressLike | null;
}

// Skor prioritas kartu buat sesi belajar personalisasi. Bukan machine learning — cuma
// scoring tertimbang dari data yang sudah ada: kartu due/baru, mastery rendah, dan riwayat
// salah lebih banyak dari benar dapat skor lebih tinggi supaya diprioritaskan.
export function scoreCard(card: RecommendableCard, now = new Date()): number {
  const p = card.progress;
  let score = 0;

  const isDue = !p || p.nextReview <= now;
  if (isDue) score += 40;

  if (p) {
    score += (5 - p.mastery) * 8;
    if (p.incorrectCount > p.correctCount) score += 20;
  } else {
    score += 15; // kartu baru, belum pernah dipelajari
  }

  return score;
}

export function recommendCards<T extends RecommendableCard>(cards: T[], now = new Date(), limit = 15): T[] {
  return [...cards].sort((a, b) => scoreCard(b, now) - scoreCard(a, now)).slice(0, limit);
}

// Tag paling sering muncul di kartu yang lebih banyak salah daripada benar — proxy sederhana
// buat "area lemah" tanpa perlu kategori/topik yang di-assign manual.
export function weakTags(cards: RecommendableCard[], limit = 5): [string, number][] {
  const tagMisses: Record<string, number> = {};
  for (const card of cards) {
    if (card.progress && card.progress.incorrectCount > 0) {
      for (const tag of card.tags) {
        tagMisses[tag] = (tagMisses[tag] ?? 0) + card.progress.incorrectCount;
      }
    }
  }
  return Object.entries(tagMisses)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit);
}
