import { redirect } from "next/navigation";
import Link from "next/link";
import { Layers } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { createDeck } from "@/app/actions";

export default async function DecksPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUnique({ where: { id: userId }, select: { activeLanguageId: true } });
  if (!user) redirect("/login");
  const activeLanguageId = user.activeLanguageId ?? "ja";

  const decks = await prisma.deck.findMany({
    where: { userId, languageId: activeLanguageId },
    include: { _count: { select: { cards: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-100 text-violet-600">
          <Layers className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-ink-900">Deck Saya</h1>
          <p className="text-sm text-ink-500">{decks.length} deck</p>
        </div>
        <Link href="/" className="text-sm font-medium text-primary-600 hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>

      <form action={createDeck} className="card-shadow space-y-3 rounded-2xl border border-ink-100 bg-white p-5">
        <input type="hidden" name="languageId" value={activeLanguageId} />
        <div>
          <label className="block text-sm font-medium text-ink-700">Nama deck</label>
          <input
            type="text"
            name="name"
            required
            placeholder="Misal: Kosakata dapur"
            className="mt-1.5 w-full rounded-lg border border-ink-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-ink-700">Deskripsi (opsional)</label>
          <input
            type="text"
            name="description"
            className="mt-1.5 w-full rounded-lg border border-ink-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-700"
        >
          Buat Deck
        </button>
      </form>

      {decks.length === 0 ? (
        <p className="text-center text-sm text-ink-400">Belum ada deck untuk bahasa ini.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {decks.map((deck) => (
            <Link
              key={deck.id}
              href={`/decks/${deck.id}`}
              className="card-shadow rounded-2xl border border-ink-100 bg-white p-4 transition hover:border-primary-300"
            >
              <p className="font-semibold text-ink-900">{deck.name}</p>
              {deck.description && <p className="text-sm text-ink-500">{deck.description}</p>}
              <p className="mt-1 text-xs text-ink-400">{deck._count.cards} kartu</p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
