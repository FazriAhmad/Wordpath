import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { shuffle } from "@/lib/shuffle";
import { WritingQuiz } from "@/components/WritingQuiz";

export default async function WritingPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeLanguageId: true } });
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";

  const cards = await prisma.vocabCard.findMany({ where: { languageId: activeLanguageId } });
  const questions = shuffle(cards)
    .slice(0, 8)
    .map((c) => ({
      id: c.id,
      word: c.word,
      reading: c.reading,
      meaning: c.meaning,
      meaningId: c.meaningId,
    }));

  return <WritingQuiz questions={questions} />;
}
