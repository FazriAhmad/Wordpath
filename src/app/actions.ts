"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createDefaultSRSState, rateCard, type SRSRating } from "@/lib/srs";
import { XP_REWARD, levelFromXp, nextStreakState } from "@/lib/xp";
import { checkNewlyUnlocked, type AchievementDef } from "@/lib/achievements";

async function requireUserId() {
  const session = await auth();
  if (!session?.user) throw new Error("Unauthorized");
  return session.user.id;
}

export async function setActiveLanguage(languageId: string) {
  const userId = await requireUserId();
  await prisma.user.update({ where: { id: userId }, data: { activeLanguageId: languageId } });
  revalidatePath("/");
}

export async function toggleFavorite(cardId: string): Promise<{ isFavorite: boolean }> {
  const userId = await requireUserId();

  const existing = await prisma.favorite.findUnique({ where: { userId_cardId: { userId, cardId } } });
  if (existing) {
    await prisma.favorite.delete({ where: { userId_cardId: { userId, cardId } } });
  } else {
    await prisma.favorite.create({ data: { userId, cardId } });
  }

  revalidatePath("/");
  revalidatePath("/favorites");
  return { isFavorite: !existing };
}

export async function createDeck(formData: FormData) {
  const userId = await requireUserId();
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const languageId = String(formData.get("languageId") ?? "").trim();
  if (!name || !languageId) return;

  await prisma.deck.create({ data: { userId, name, description: description || null, languageId } });
  revalidatePath("/decks");
}

export async function deleteDeck(deckId: string) {
  const userId = await requireUserId();
  await prisma.deck.deleteMany({ where: { id: deckId, userId } });
  revalidatePath("/decks");
  redirect("/decks");
}

export async function toggleCardInDeck(deckId: string, cardId: string): Promise<{ inDeck: boolean }> {
  const userId = await requireUserId();

  const deck = await prisma.deck.findUnique({ where: { id: deckId }, select: { userId: true } });
  if (!deck || deck.userId !== userId) throw new Error("Unauthorized");

  const existing = await prisma.deckCard.findUnique({ where: { deckId_cardId: { deckId, cardId } } });
  if (existing) {
    await prisma.deckCard.delete({ where: { deckId_cardId: { deckId, cardId } } });
  } else {
    await prisma.deckCard.create({ data: { deckId, cardId } });
  }

  revalidatePath(`/decks/${deckId}`);
  return { inDeck: !existing };
}

export async function updateReminderSettings(enabled: boolean, time: string) {
  const userId = await requireUserId();
  if (!/^\d{2}:\d{2}$/.test(time)) throw new Error("Format waktu tidak valid");

  await prisma.user.update({ where: { id: userId }, data: { reminderEnabled: enabled, reminderTime: time } });
  revalidatePath("/settings");
}

export async function getReminderStatus(): Promise<{
  enabled: boolean;
  time: string;
  studiedToday: boolean;
}> {
  const userId = await requireUserId();
  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { reminderEnabled: true, reminderTime: true, lastStudyDate: true },
  });

  const todayKey = new Date().toISOString().slice(0, 10);
  const studiedToday = user.lastStudyDate?.toISOString().slice(0, 10) === todayKey;

  return { enabled: user.reminderEnabled, time: user.reminderTime, studiedToday };
}

export async function reviewCard(cardId: string, rating: SRSRating) {
  const userId = await requireUserId();

  const [card, existing, user] = await Promise.all([
    prisma.vocabCard.findUniqueOrThrow({ where: { id: cardId }, select: { languageId: true } }),
    prisma.cardProgress.findUnique({ where: { userId_cardId: { userId, cardId } } }),
    prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: { currentStreak: true, longestStreak: true, lastStudyDate: true },
    }),
  ]);

  const result = rateCard(existing ?? createDefaultSRSState(), rating);
  const xpEarned = XP_REWARD[rating];
  const streak = nextStreakState(user.lastStudyDate, user.currentStreak, user.longestStreak);

  await Promise.all([
    prisma.cardProgress.upsert({
      where: { userId_cardId: { userId, cardId } },
      create: { userId, cardId, ...result },
      update: { ...result },
    }),
    prisma.reviewLog.create({
      data: { userId, cardId, languageId: card.languageId, rating },
    }),
    prisma.user.update({
      where: { id: userId },
      data: {
        totalXp: { increment: xpEarned },
        currentStreak: streak.currentStreak,
        longestStreak: streak.longestStreak,
        lastStudyDate: streak.lastStudyDate,
      },
    }),
  ]);

  const newlyUnlocked = await unlockAchievements(userId, streak.currentStreak);

  revalidatePath("/");
  return { xpEarned: xpEarned + newlyUnlocked.reduce((sum, a) => sum + a.xpReward, 0), newlyUnlocked };
}

async function unlockAchievements(userId: string, currentStreak: number): Promise<AchievementDef[]> {
  const [cardsStudied, masteredCards, reviewCount, unlockedRows, freshUser] = await Promise.all([
    prisma.cardProgress.count({ where: { userId } }),
    prisma.cardProgress.count({ where: { userId, mastery: 5 } }),
    prisma.reviewLog.count({ where: { userId } }),
    prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true } }),
    prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { totalXp: true } }),
  ]);

  const newlyUnlocked = checkNewlyUnlocked(
    {
      cardsStudied,
      masteredCards,
      currentStreak,
      level: levelFromXp(freshUser.totalXp).level,
      isFirstReview: reviewCount === 1,
    },
    new Set(unlockedRows.map((r) => r.achievementId)),
  );

  if (newlyUnlocked.length === 0) return [];

  const bonusXp = newlyUnlocked.reduce((sum, a) => sum + a.xpReward, 0);
  await Promise.all([
    prisma.userAchievement.createMany({
      data: newlyUnlocked.map((a) => ({ userId, achievementId: a.id })),
    }),
    prisma.user.update({ where: { id: userId }, data: { totalXp: { increment: bonusXp } } }),
  ]);

  return newlyUnlocked;
}
