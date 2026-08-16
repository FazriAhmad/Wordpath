import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { deleteDeck } from "@/app/actions";
import { DeckCardRow } from "@/components/DeckCardRow";

export default async function DeckDetailPage({ params }: PageProps<"/decks/[id]">) {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const { id } = await params;
  const deck = await prisma.deck.findUnique({
    where: { id },
    include: { cards: { include: { card: true } } },
  });
  if (!deck || deck.userId !== userId) notFound();

  const deckCardIds = new Set(deck.cards.map((dc) => dc.cardId));
  const otherCards = await prisma.vocabCard.findMany({
    where: { languageId: deck.languageId, id: { notIn: [...deckCardIds] } },
    orderBy: { word: "asc" },
  });

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-ink-900">{deck.name}</h1>
          {deck.description && <p className="text-sm text-ink-500">{deck.description}</p>}
        </div>
        <Link href="/decks" className="text-sm font-medium text-primary-600 hover:underline">
          Kembali ke Deck
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        <Link
          href={`/study?deck=${deck.id}`}
          className="inline-block rounded-xl bg-primary-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-700"
        >
          Pelajari Deck
        </Link>
        <form action={deleteDeck.bind(null, deck.id)}>
          <button
            type="submit"
            className="rounded-xl border border-rose-300 px-4 py-2 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            Hapus Deck
          </button>
        </form>
      </div>

      <section>
        <h2 className="text-sm font-medium text-ink-500">Kartu di deck ini ({deck.cards.length})</h2>
        {deck.cards.length === 0 ? (
          <p className="mt-2 text-sm text-ink-400">Belum ada kartu. Tambah dari daftar di bawah.</p>
        ) : (
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {deck.cards.map((dc) => (
              <DeckCardRow
                key={dc.cardId}
                deckId={deck.id}
                id={dc.card.id}
                word={dc.card.word}
                reading={dc.card.reading}
                meaning={dc.card.meaning}
                inDeck
              />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-sm font-medium text-ink-500">Tambah kartu</h2>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {otherCards.map((c) => (
            <DeckCardRow
              key={c.id}
              deckId={deck.id}
              id={c.id}
              word={c.word}
              reading={c.reading}
              meaning={c.meaning}
              inDeck={false}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
