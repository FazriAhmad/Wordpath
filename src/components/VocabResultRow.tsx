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
  level: string;
  isFavorite: boolean;
}

export function VocabResultRow({ id, word, reading, meaning, meaningId, level, isFavorite: initial }: Props) {
  const [isFavorite, setIsFavorite] = useState(initial);

  return (
    <div className="card-shadow flex items-center justify-between gap-3 rounded-xl border border-ink-100 bg-white p-3">
      <div className="min-w-0">
        <div className="flex items-baseline gap-2">
          <p className="font-medium text-ink-900">{word}</p>
          <span className="rounded-full bg-ink-100 px-1.5 py-0.5 text-[10px] font-medium text-ink-500">{level}</span>
        </div>
        <p className="truncate text-sm text-ink-500">
          {reading ? `${reading} · ` : ""}
          {meaning}
        </p>
        <p className="truncate text-xs text-ink-400">{meaningId}</p>
      </div>
      <button
        onClick={() => {
          setIsFavorite((v) => !v);
          toggleFavorite(id);
        }}
        aria-label={isFavorite ? "Hapus dari favorit" : "Tandai favorit"}
        className="shrink-0 rounded-full p-1.5 text-rose-500 transition hover:bg-rose-50"
      >
        <Heart className={`h-5 w-5 ${isFavorite ? "fill-current" : ""}`} />
      </button>
    </div>
  );
}
