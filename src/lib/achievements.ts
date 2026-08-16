export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  xpReward: number;
  condition: string;
}

// Subset dari daftar achievement referensi — cuma yang kondisinya bisa dicek dari fitur
// yang sudah ada (review kartu, streak, XP/level). listening/writing/speaking/deck/favorite
// dilewati dulu karena fiturnya sendiri belum ada (Fase 3+).
export const ACHIEVEMENTS: AchievementDef[] = [
  { id: "first-session", title: "Langkah Pertama", description: "Selesaikan review pertama Anda", icon: "🎯", xpReward: 50, condition: "first_session" },
  { id: "streak-3", title: "Mulai Membara", description: "Pertahankan streak 3 hari", icon: "🔥", xpReward: 100, condition: "streak_3" },
  { id: "streak-7", title: "Pejuang Mingguan", description: "Pertahankan streak 7 hari", icon: "⚡", xpReward: 250, condition: "streak_7" },
  { id: "streak-30", title: "Master Bulanan", description: "Pertahankan streak 30 hari", icon: "👑", xpReward: 1000, condition: "streak_30" },
  { id: "cards-10", title: "Pembelajar Cepat", description: "Pelajari 10 kartu", icon: "📚", xpReward: 75, condition: "cards_10" },
  { id: "cards-50", title: "Siswa Berdedikasi", description: "Pelajari 50 kartu", icon: "📖", xpReward: 200, condition: "cards_50" },
  { id: "cards-100", title: "Klub Seratus", description: "Pelajari 100 kartu", icon: "💯", xpReward: 500, condition: "cards_100" },
  { id: "mastery-5", title: "Penguasaan Awal", description: "Kuasai 5 kartu (mastery penuh)", icon: "⭐", xpReward: 150, condition: "mastery_5" },
  { id: "mastery-20", title: "Penjaga Pengetahuan", description: "Kuasai 20 kartu", icon: "🏆", xpReward: 400, condition: "mastery_20" },
  { id: "level-5", title: "Bintang yang Naik", description: "Capai level 5", icon: "🌟", xpReward: 200, condition: "level_5" },
  { id: "level-10", title: "Jalan Sang Sensei", description: "Capai level 10", icon: "🎓", xpReward: 500, condition: "level_10" },
];

export interface AchievementStats {
  cardsStudied: number;
  masteredCards: number;
  currentStreak: number;
  level: number;
  isFirstReview: boolean;
}

const CONDITION_CHECKS: Record<string, (s: AchievementStats) => boolean> = {
  first_session: (s) => s.isFirstReview,
  streak_3: (s) => s.currentStreak >= 3,
  streak_7: (s) => s.currentStreak >= 7,
  streak_30: (s) => s.currentStreak >= 30,
  cards_10: (s) => s.cardsStudied >= 10,
  cards_50: (s) => s.cardsStudied >= 50,
  cards_100: (s) => s.cardsStudied >= 100,
  mastery_5: (s) => s.masteredCards >= 5,
  mastery_20: (s) => s.masteredCards >= 20,
  level_5: (s) => s.level >= 5,
  level_10: (s) => s.level >= 10,
};

export function checkNewlyUnlocked(stats: AchievementStats, alreadyUnlockedIds: Set<string>): AchievementDef[] {
  return ACHIEVEMENTS.filter((a) => !alreadyUnlockedIds.has(a.id) && CONDITION_CHECKS[a.condition]?.(stats));
}
