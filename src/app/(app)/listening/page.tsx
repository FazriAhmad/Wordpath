import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { buildMultipleChoiceQuestions } from "@/lib/quiz";
import { ListeningQuiz } from "@/components/ListeningQuiz";

export default async function ListeningPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeLanguageId: true } });
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";

  const [language, cards] = await Promise.all([
    prisma.language.findUniqueOrThrow({ where: { id: activeLanguageId } }),
    prisma.vocabCard.findMany({ where: { languageId: activeLanguageId, NOT: { type: "kanji" } } }),
  ]);

  const questions = buildMultipleChoiceQuestions(cards);

  return <ListeningQuiz questions={questions} locale={language.locale} />;
}
