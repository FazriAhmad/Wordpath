"use client";

import { useState } from "react";
import { toggleCardInDeck } from "@/app/actions";

interface Props {
  deckId: string;
  id: string;
  word: string;
  reading: string | null;
  meaning: string;
  inDeck: boolean;
}

export function DeckCardRow({ deckId, id, word, reading, meaning, inDeck: initialInDeck }: Props) {
  const [inDeck, setInDeck] = useState(initialInDeck);

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white p-3">
      <div className="min-w-0">
        <p className="font-medium text-ink-900">{word}</p>
        <p className="truncate text-xs text-ink-500">
          {reading ? `${reading} · ` : ""}
          {meaning}
        </p>
      </div>
      <button
        onClick={() => {
          setInDeck((v) => !v);
          toggleCardInDeck(deckId, id);
        }}
        className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
          inDeck
            ? "border border-rose-300 text-rose-600 hover:bg-rose-50"
            : "bg-primary-600 text-white hover:bg-primary-700"
        }`}
      >
        {inDeck ? "Hapus" : "Tambah"}
      </button>
    </div>
  );
}
