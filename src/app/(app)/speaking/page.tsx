import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { shuffle } from "@/lib/shuffle";
import { SpeakingQuiz } from "@/components/SpeakingQuiz";

export default async function SpeakingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeLanguageId: true } });
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";

  const [language, cards] = await Promise.all([
    prisma.language.findUniqueOrThrow({ where: { id: activeLanguageId } }),
    prisma.vocabCard.findMany({ where: { languageId: activeLanguageId } }),
  ]);

  const questions = shuffle(cards)
    .slice(0, 8)
    .map((c) => ({
      id: c.id,
      word: c.word,
      reading: c.reading,
      meaning: c.meaning,
      meaningId: c.meaningId,
      audioText: c.audioText ?? c.word,
    }));

  return <SpeakingQuiz questions={questions} locale={language.locale} />;
}
