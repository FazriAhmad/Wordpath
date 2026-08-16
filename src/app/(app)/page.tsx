import { redirect } from "next/navigation";
import Link from "next/link";
import {
  Brain,
  Headphones,
  PenTool,
  Mic,
  ListChecks,
  Sparkles,
  Heart,
  Layers,
  Search,
  Trophy,
  Flame,
  Zap,
  ArrowRight,
} from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { setActiveLanguage } from "@/app/actions";
import { levelFromXp } from "@/lib/xp";
import { ACHIEVEMENTS } from "@/lib/achievements";

const quickActions = [
  { href: "/study", icon: Brain, label: "Spaced Repetition" },
  { href: "/listening", icon: Headphones, label: "Listening" },
  { href: "/writing", icon: PenTool, label: "Menulis" },
  { href: "/speaking", icon: Mic, label: "Bicara" },
  { href: "/quiz", icon: ListChecks, label: "Pilihan Ganda" },
  { href: "/personalized", icon: Sparkles, label: "Personalisasi" },
];

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const [user, languages] = await Promise.all([
    prisma.user.findUnique({
      where: { id: userId },
      select: { activeLanguageId: true, totalXp: true, currentStreak: true, longestStreak: true },
    }),
    prisma.language.findMany({ orderBy: { id: "asc" } }),
  ]);
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";
  const activeLanguage = languages.find((l) => l.id === activeLanguageId);
  const { level, xp, xpToNextLevel } = levelFromXp(user.totalXp);

  const now = new Date();
  const [totalCards, reviewedCount, dueCount, levelBreakdown] = await Promise.all([
    prisma.vocabCard.count({ where: { languageId: activeLanguageId } }),
    prisma.cardProgress.count({ where: { userId, card: { languageId: activeLanguageId } } }),
    prisma.cardProgress.count({
      where: { userId, card: { languageId: activeLanguageId }, nextReview: { lte: now } },
    }),
    prisma.vocabCard.groupBy({ by: ["level"], where: { languageId: activeLanguageId }, _count: true }),
  ]);
  const newCount = totalCards - reviewedCount;
  const due = dueCount + newCount;
  const unlockedAchievements = await prisma.userAchievement.count({ where: { userId } });
  const favoriteCount = await prisma.favorite.count({ where: { userId, card: { languageId: activeLanguageId } } });
  const deckCount = await prisma.deck.count({ where: { userId, languageId: activeLanguageId } });

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <section className="gradient-hero relative overflow-hidden rounded-3xl p-6 text-white shadow-xl shadow-primary-200 sm:p-8">
        <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 right-20 h-32 w-32 rounded-full bg-white/10" />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm font-medium text-white/80">Halo, {session.user.name ?? "pembelajar"}! 👋</p>
            <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Siap lanjutkan belajar {activeLanguage?.name}?</h2>
            <p className="mt-2 max-w-md text-sm text-white/75">
              {due} kartu perlu direview · pertahankan streak {user.currentStreak} hari-mu!
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                href="/study"
                className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-sm font-semibold text-primary-700 transition hover:bg-primary-50"
              >
                Mulai Belajar <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/personalized"
                className="inline-flex items-center gap-1.5 rounded-xl border border-white/40 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <Sparkles className="h-4 w-4" /> Personalisasi
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-2">
            {[
              { icon: Flame, label: "Streak", value: `${user.currentStreak}h` },
              { icon: Zap, label: "Level", value: level },
              { icon: Trophy, label: "Achievement", value: `${unlockedAchievements}/${ACHIEVEMENTS.length}` },
              { icon: Layers, label: "Deck", value: deckCount },
            ].map((s) => (
              <div key={s.label} className="rounded-2xl bg-white/15 px-4 py-3 backdrop-blur">
                <s.icon className="h-4 w-4 text-white/80" />
                <p className="mt-1 text-xl font-bold">{s.value}</p>
                <p className="text-xs text-white/70">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 mt-6">
          <div className="mb-1 flex justify-between text-xs text-white/80">
            <span>Progress ke level {level + 1}</span>
            <span>
              {xp}/{xpToNextLevel} XP
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/20">
            <div className="h-full rounded-full bg-white" style={{ width: `${Math.min(100, (xp / xpToNextLevel) * 100)}%` }} />
          </div>
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-ink-400">Mulai Cepat</h3>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {quickActions.map((a) => (
            <Link
              key={a.href}
              href={a.href}
              className="card-shadow group flex flex-col items-center rounded-2xl border border-ink-100 bg-white p-4 text-center transition hover:border-primary-200 hover:shadow-lg"
            >
              <div className="gradient-hero mb-2 flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-md transition group-hover:scale-110">
                <a.icon className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-ink-800">{a.label}</p>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-3">
        <Link
          href="/favorites"
          className="card-shadow flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4 transition hover:border-primary-200"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-50 text-rose-500">
            <Heart className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-ink-500">Favorit</p>
            <p className="font-bold text-ink-900">{favoriteCount} kartu</p>
          </div>
        </Link>
        <Link
          href="/vocabulary"
          className="card-shadow flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4 transition hover:border-primary-200"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
            <Search className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-ink-500">Kosakata</p>
            <p className="font-bold text-ink-900">Cari kata</p>
          </div>
        </Link>
        <Link
          href="/decks"
          className="card-shadow flex items-center gap-3 rounded-2xl border border-ink-100 bg-white p-4 transition hover:border-primary-200"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <p className="text-xs text-ink-500">Deck Saya</p>
            <p className="font-bold text-ink-900">{deckCount} deck</p>
          </div>
        </Link>
      </div>

      <section className="card-shadow rounded-3xl border border-ink-100 bg-white p-5">
        <h2 className="text-sm font-medium text-ink-500">Bahasa aktif</h2>
        <div className="mt-2 flex flex-wrap gap-2">
          {languages.map((lang) => (
            <form key={lang.id} action={setActiveLanguage.bind(null, lang.id)}>
              <button
                type="submit"
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  lang.id === activeLanguageId
                    ? "bg-primary-600 text-white"
                    : "border border-ink-200 text-ink-600 hover:bg-ink-50"
                }`}
              >
                {lang.name}
              </button>
            </form>
          ))}
        </div>
        <p className="mt-3 text-sm text-ink-500">
          {activeLanguage?.name} · sistem level {activeLanguage?.levelSystem} · {totalCards} total kartu ·{" "}
          {newCount} kartu baru
        </p>
      </section>

      <section className="card-shadow rounded-3xl border border-ink-100 bg-white p-5">
        <h3 className="mb-3 font-semibold text-ink-900">Kartu per level</h3>
        <div className="space-y-2.5">
          {levelBreakdown
            .sort((a, b) => a.level.localeCompare(b.level))
            .map((l) => (
              <div key={l.level} className="flex items-center gap-3">
                <span className="w-10 text-xs font-medium text-ink-500">{l.level}</span>
                <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink-100">
                  <div
                    className="gradient-hero h-full rounded-full"
                    style={{ width: `${(l._count / totalCards) * 100}%` }}
                  />
                </div>
                <span className="w-14 text-right text-xs font-medium text-ink-600">{l._count} kartu</span>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
