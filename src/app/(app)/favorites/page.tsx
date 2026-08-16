import { redirect } from "next/navigation";
import Link from "next/link";
import { Heart } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { FavoriteCard } from "@/components/FavoriteCard";

export default async function FavoritesPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeLanguageId: true } });
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";

  const favorites = await prisma.favorite.findMany({
    where: { userId, card: { languageId: activeLanguageId } },
    include: { card: true },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-rose-500">
          <Heart className="h-6 w-6 fill-current" />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-ink-900">Favorit</h1>
          <p className="text-sm text-ink-500">{favorites.length} kartu tersimpan</p>
        </div>
        <Link href="/" className="text-sm font-medium text-primary-600 hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>

      {favorites.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-ink-200 bg-white py-16 text-center">
          <Heart className="mx-auto h-10 w-10 text-ink-300" />
          <p className="mt-3 font-semibold text-ink-700">Belum ada kartu favorit</p>
          <p className="mt-1 text-sm text-ink-400">Tandai kartu lewat ikon hati saat belajar.</p>
          <Link
            href="/study"
            className="mt-4 inline-block rounded-xl bg-primary-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-700"
          >
            Mulai Belajar
          </Link>
        </div>
      ) : (
        <>
          <Link
            href="/study?favorites=1"
            className="inline-block rounded-xl bg-primary-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-700"
          >
            Pelajari Favorit
          </Link>
          <div className="grid gap-3 sm:grid-cols-2">
            {favorites.map((f) => (
              <FavoriteCard
                key={f.cardId}
                id={f.card.id}
                word={f.card.word}
                reading={f.card.reading}
                meaning={f.card.meaning}
                meaningId={f.card.meaningId}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
