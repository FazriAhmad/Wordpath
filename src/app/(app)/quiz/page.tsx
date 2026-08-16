import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { buildMultipleChoiceQuestions } from "@/lib/quiz";
import { MultipleChoiceQuiz } from "@/components/MultipleChoiceQuiz";

export default async function QuizPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeLanguageId: true } });
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";

  const cards = await prisma.vocabCard.findMany({ where: { languageId: activeLanguageId } });
  const questions = buildMultipleChoiceQuestions(cards);

  return <MultipleChoiceQuiz questions={questions} />;
}
