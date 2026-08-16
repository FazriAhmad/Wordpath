import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { StudySession } from "@/components/StudySession";
import { shuffle } from "@/lib/shuffle";
import { recommendCards } from "@/lib/recommendations";

export default async function StudyPage({ searchParams }: PageProps<"/study">) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeLanguageId: true } });
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";

  const { favorites, deck, recommended } = await searchParams;
  const favoritesOnly = favorites === "1";
  const deckId = typeof deck === "string" ? deck : undefined;
  const recommendedOnly = recommended === "1";

  const scoped = favoritesOnly || !!deckId || recommendedOnly;
  const cards = await prisma.vocabCard.findMany({
    where: {
      languageId: activeLanguageId,
      ...(favoritesOnly ? { favorites: { some: { userId } } } : {}),
      ...(deckId ? { deckCards: { some: { deckId, deck: { userId } } } } : {}),
    },
    include: { cardProgress: { where: { userId } }, favorites: { where: { userId } } },
  });

  const now = new Date();
  const due = cards.filter((c) => c.cardProgress.length === 0 || c.cardProgress[0].nextReview <= now);

  const pool = recommendedOnly
    ? recommendCards(
        cards.map((c) => ({ ...c, progress: c.cardProgress[0] ?? null })),
        now,
        10,
      )
    : scoped
      ? cards
      : due.length > 0
        ? due
        : cards;

  const orderedPool = recommendedOnly ? pool : shuffle(pool).slice(0, 20);
  const sessionCards = orderedPool.map((c) => ({
    id: c.id,
    word: c.word,
    reading: c.reading,
    meaning: c.meaning,
    meaningId: c.meaningId,
    level: c.level,
    examples: c.examples as { en?: string; jp?: string; reading?: string; id?: string }[],
    tags: c.tags,
    isFavorite: c.favorites.length > 0,
  }));

  return <StudySession cards={sessionCards} />;
}
