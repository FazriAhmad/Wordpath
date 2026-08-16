import { redirect } from "next/navigation";
import Link from "next/link";
import { Search } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { VocabResultRow } from "@/components/VocabResultRow";

export default async function VocabularyPage({ searchParams }: PageProps<"/vocabulary">) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeLanguageId: true } });
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";

  const { q, level } = await searchParams;
  const query = typeof q === "string" ? q.trim() : "";
  const levelFilter = typeof level === "string" && level !== "ALL" ? level : undefined;

  const [levels, results] = await Promise.all([
    prisma.vocabCard.findMany({
      where: { languageId: activeLanguageId },
      distinct: ["level"],
      select: { level: true },
      orderBy: { level: "asc" },
    }),
    query || levelFilter
      ? prisma.vocabCard.findMany({
          where: {
            languageId: activeLanguageId,
            ...(levelFilter ? { level: levelFilter } : {}),
            ...(query
              ? {
                  OR: [
                    { word: { contains: query, mode: "insensitive" } },
                    { reading: { contains: query, mode: "insensitive" } },
                    { meaning: { contains: query, mode: "insensitive" } },
                    { meaningId: { contains: query, mode: "insensitive" } },
                  ],
                }
              : {}),
          },
          include: { favorites: { where: { userId } } },
          orderBy: { word: "asc" },
          take: 50,
        })
      : Promise.resolve([]),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-100 text-sky-600">
          <Search className="h-6 w-6" />
        </div>
        <h1 className="flex-1 text-xl font-bold text-ink-900">Cari Kosakata</h1>
        <Link href="/" className="text-sm font-medium text-primary-600 hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>

      <form className="card-shadow flex flex-wrap gap-2 rounded-2xl border border-ink-100 bg-white p-4">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Cari kata, cara baca, atau arti..."
          className="min-w-0 flex-1 rounded-lg border border-ink-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
        />
        <select
          name="level"
          defaultValue={levelFilter ?? "ALL"}
          className="rounded-lg border border-ink-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary-500"
        >
          <option value="ALL">Semua level</option>
          {levels.map((l) => (
            <option key={l.level} value={l.level}>
              {l.level}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-lg bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-700"
        >
          Cari
        </button>
      </form>

      {!query && !levelFilter ? (
        <p className="text-center text-sm text-ink-400">Ketik kata kunci atau pilih level untuk mulai mencari.</p>
      ) : results.length === 0 ? (
        <p className="text-center text-sm text-ink-400">Tidak ada kartu yang cocok.</p>
      ) : (
        <div className="grid gap-2 sm:grid-cols-2">
          {results.map((c) => (
            <VocabResultRow
              key={c.id}
              id={c.id}
              word={c.word}
              reading={c.reading}
              meaning={c.meaning}
              meaningId={c.meaningId}
              level={c.level}
              isFavorite={c.favorites.length > 0}
            />
          ))}
        </div>
      )}
    </div>
  );
}
