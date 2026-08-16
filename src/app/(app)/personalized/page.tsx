import { redirect } from "next/navigation";
import Link from "next/link";
import { Sparkles, Play } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { recommendCards, weakTags } from "@/lib/recommendations";

export default async function PersonalizedPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeLanguageId: true } });
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";

  const cards = await prisma.vocabCard.findMany({
    where: { languageId: activeLanguageId },
    include: { cardProgress: { where: { userId } } },
  });

  const now = new Date();
  const withProgress = cards.map((c) => ({ ...c, progress: c.cardProgress[0] ?? null }));
  const recommendations = recommendCards(withProgress, now, 10);
  const weak = weakTags(withProgress);
  const dueCount = recommendations.filter((c) => !c.progress || c.progress.nextReview <= now).length;

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="rounded-3xl bg-gradient-to-br from-fuchsia-500 via-pink-500 to-rose-500 p-6 text-white shadow-xl shadow-fuchsia-200 sm:p-8">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/20 backdrop-blur">
            <Sparkles className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">Belajar Personalisasi</h1>
            <p className="mt-1 max-w-lg text-sm text-white/80">
              Urutan kartu disusun dari data belajarmu: kartu yang perlu direview, mastery rendah, dan yang sering
              salah diprioritaskan duluan.
            </p>
          </div>
        </div>
        {recommendations.length > 0 && (
          <Link
            href="/study?recommended=1"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-fuchsia-700 transition hover:bg-fuchsia-50"
          >
            <Play className="h-4 w-4" /> Mulai Sesi Personalisasi
          </Link>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="card-shadow rounded-2xl border border-ink-100 bg-white p-4">
          <p className="text-sm font-medium text-ink-500">Perlu Direview</p>
          <p className="mt-1 text-2xl font-bold text-ink-900">{dueCount} kartu</p>
        </div>
        <div className="card-shadow rounded-2xl border border-ink-100 bg-white p-4">
          <p className="text-sm font-medium text-ink-500">Area Lemah</p>
          {weak.length > 0 ? (
            <p className="mt-1 text-sm text-ink-700">{weak.map(([tag]) => tag).join(", ")}</p>
          ) : (
            <p className="mt-1 text-sm text-ink-400">Belum cukup data — terus belajar!</p>
          )}
        </div>
      </div>

      <div className="card-shadow rounded-3xl border border-ink-100 bg-white p-5">
        <h2 className="font-semibold text-ink-900">Rekomendasi Kartu</h2>
        {recommendations.length === 0 ? (
          <p className="mt-2 text-sm text-ink-400">Belum ada kartu untuk bahasa ini.</p>
        ) : (
          <div className="mt-3 space-y-2">
            {recommendations.map((c, i) => (
              <div key={c.id} className="flex items-center gap-3 rounded-xl bg-ink-50 px-3 py-2.5">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-fuchsia-100 text-xs font-bold text-fuchsia-700">
                  {i + 1}
                </span>
                <span className="w-14 shrink-0 text-lg font-medium text-ink-900">{c.word}</span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-ink-800">{c.meaning}</p>
                  <p className="text-xs text-ink-400">
                    {c.level} · mastery {c.progress?.mastery ?? 0}
                  </p>
                </div>
                {c.progress && c.progress.incorrectCount > c.progress.correctCount && (
                  <span className="shrink-0 rounded-full bg-rose-100 px-2 py-0.5 text-[10px] font-bold text-rose-600">
                    lemah
                  </span>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <Link href="/" className="inline-block text-sm font-medium text-primary-600 hover:underline">
        Kembali ke Dashboard
      </Link>
    </div>
  );
}
