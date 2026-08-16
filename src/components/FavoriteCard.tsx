"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toggleFavorite } from "@/app/actions";

interface Props {
  id: string;
  word: string;
  reading: string | null;
  meaning: string;
  meaningId: string;
}

export function FavoriteCard({ id, word, reading, meaning, meaningId }: Props) {
  const [removed, setRemoved] = useState(false);

  if (removed) return null;

  return (
    <div className="card-shadow flex items-center justify-between gap-3 rounded-2xl border border-ink-100 bg-white p-4">
      <div className="min-w-0">
        <p className="font-semibold text-ink-900">{word}</p>
        <p className="truncate text-sm text-ink-500">
          {reading ? `${reading} · ` : ""}
          {meaning}
        </p>
        <p className="truncate text-xs text-ink-400">{meaningId}</p>
      </div>
      <button
        onClick={() => {
          setRemoved(true);
          toggleFavorite(id);
        }}
        aria-label="Hapus dari favorit"
        className="shrink-0 rounded-full p-2 text-rose-500 transition hover:bg-rose-50"
      >
        <Heart className="h-5 w-5 fill-current" />
      </button>
    </div>
  );
}
