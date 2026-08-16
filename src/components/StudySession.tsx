"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Heart, CheckCircle2 } from "lucide-react";
import { reviewCard, toggleFavorite } from "@/app/actions";
import type { SRSRating } from "@/lib/srs";
import type { AchievementDef } from "@/lib/achievements";

interface Example {
  en?: string;
  jp?: string;
  reading?: string;
  id?: string;
}

interface StudyCard {
  id: string;
  word: string;
  reading: string | null;
  meaning: string;
  meaningId: string;
  level: string;
  examples: Example[];
  tags: string[];
  isFavorite: boolean;
}

const RATINGS: { rating: SRSRating; label: string; className: string }[] = [
  { rating: "again", label: "Lupa", className: "bg-rose-50 text-rose-700 hover:bg-rose-100" },
  { rating: "hard", label: "Sulit", className: "bg-amber-50 text-amber-700 hover:bg-amber-100" },
  { rating: "good", label: "Ingat", className: "bg-sky-50 text-sky-700 hover:bg-sky-100" },
  { rating: "easy", label: "Mudah", className: "bg-emerald-50 text-emerald-700 hover:bg-emerald-100" },
];

export function StudySession({ cards: initialCards }: { cards: StudyCard[] }) {
  // Server actions (reviewCard/toggleFavorite) memicu Next.js re-render halaman ini secara
  // implisit, dan /study/page.tsx nge-shuffle kartu baru tiap render — jadi kartu sesi harus
  // dibekukan di client saat mount pertama, bukan dibaca langsung dari prop tiap render.
  const [cards] = useState(initialCards);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [correct, setCorrect] = useState(0);
  const [incorrect, setIncorrect] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<AchievementDef[]>([]);
  const [favoriteIds, setFavoriteIds] = useState(() => new Set(cards.filter((c) => c.isFavorite).map((c) => c.id)));
  const [isPending, startTransition] = useTransition();

  if (cards.length === 0) {
    return (
      <div className="card-shadow rounded-3xl border border-ink-100 bg-white p-6 text-center">
        <p className="text-ink-600">Belum ada kartu untuk bahasa ini.</p>
        <Link href="/" className="mt-3 inline-block text-sm font-medium text-primary-600 hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  const finished = index >= cards.length;
  if (finished) {
    return (
      <div className="mx-auto max-w-md py-6 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-8 w-8 text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold text-ink-900">Sesi selesai!</h2>
        <p className="mt-2 text-sm text-ink-500">
          {correct} benar · {incorrect} kurang lancar dari {cards.length} kartu
        </p>
        <p className="mt-1 text-sm font-medium text-amber-600">+{xpEarned} XP</p>

        {unlockedAchievements.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Achievement baru</p>
            {unlockedAchievements.map((a) => (
              <div key={a.id} className="flex items-center gap-3 rounded-xl bg-amber-50 p-3 text-left">
                <span className="text-2xl">{a.icon}</span>
                <div>
                  <p className="text-sm font-semibold text-ink-900">{a.title}</p>
                  <p className="text-xs text-ink-500">{a.description}</p>
                </div>
              </div>
            ))}
          </div>
        )}

        <Link
          href="/"
          className="mt-6 inline-block rounded-xl bg-primary-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-primary-700"
        >
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  const card = cards[index];
  const isFavorite = favoriteIds.has(card.id);

  function handleToggleFavorite() {
    setFavoriteIds((prev) => {
      const next = new Set(prev);
      if (next.has(card.id)) next.delete(card.id);
      else next.add(card.id);
      return next;
    });
    toggleFavorite(card.id);
  }

  function handleRate(rating: SRSRating) {
    if (isPending) return;
    if (rating === "again") setIncorrect((c) => c + 1);
    else setCorrect((c) => c + 1);

    startTransition(async () => {
      const { xpEarned: earned, newlyUnlocked } = await reviewCard(card.id, rating);
      setXpEarned((x) => x + earned);
      if (newlyUnlocked.length > 0) setUnlockedAchievements((prev) => [...prev, ...newlyUnlocked]);
      setRevealed(false);
      setIndex((i) => i + 1);
    });
  }

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-3 flex items-center justify-between text-sm text-ink-500">
        <span>
          Kartu {index + 1} dari {cards.length}
        </span>
        <span className="rounded-full bg-ink-100 px-2.5 py-0.5 text-xs font-medium text-ink-600">{card.level}</span>
      </div>

      <div className="card-shadow-lg relative rounded-3xl border border-ink-100 bg-white p-8 text-center">
        <button
          onClick={handleToggleFavorite}
          aria-label={isFavorite ? "Hapus dari favorit" : "Tandai favorit"}
          className="absolute right-4 top-4 rounded-full p-1.5 text-rose-500 transition hover:bg-rose-50"
        >
          <Heart className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
        </button>
        <p className="text-3xl font-bold text-ink-900">{card.word}</p>
        {card.reading && <p className="mt-1 text-ink-500">{card.reading}</p>}

        {revealed ? (
          <div className="mt-6 space-y-3 text-left">
            <div>
              <p className="font-medium text-ink-900">{card.meaning}</p>
              <p className="text-sm text-ink-500">{card.meaningId}</p>
            </div>
            {card.examples.map((ex, i) => (
              <div key={i} className="rounded-xl bg-primary-50 p-3 text-sm">
                <p className="text-ink-800">{ex.jp ?? ex.en}</p>
                {ex.reading && <p className="text-ink-500">{ex.reading}</p>}
                <p className="text-ink-600">{ex.jp ? ex.en : ex.id}</p>
              </div>
            ))}
          </div>
        ) : (
          <button
            onClick={() => setRevealed(true)}
            className="mt-6 rounded-xl border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 transition hover:bg-ink-50"
          >
            Tampilkan Jawaban
          </button>
        )}
      </div>

      {revealed && (
        <div className="mt-4 grid grid-cols-4 gap-2">
          {RATINGS.map((r) => (
            <button
              key={r.rating}
              onClick={() => handleRate(r.rating)}
              disabled={isPending}
              className={`rounded-xl py-3 text-sm font-medium transition disabled:opacity-50 ${r.className}`}
            >
              {r.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
