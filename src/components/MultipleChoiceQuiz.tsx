"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { reviewCard } from "@/app/actions";
import type { AchievementDef } from "@/lib/achievements";

interface Question {
  id: string;
  word: string;
  reading: string | null;
  meaning: string;
  meaningId: string;
  options: string[];
}

export function MultipleChoiceQuiz({ questions: initialQuestions }: { questions: Question[] }) {
  // reviewCard() bikin Next.js re-render halaman ini, dan page.tsx nge-shuffle soal baru tiap
  // render — bekukan soal di client saat mount pertama biar sesi tidak ganti kartu diam-diam.
  const [questions] = useState(initialQuestions);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<AchievementDef[]>([]);
  const [isPending, startTransition] = useTransition();

  if (questions.length === 0) {
    return (
      <div className="card-shadow rounded-3xl border border-ink-100 bg-white p-6 text-center">
        <p className="text-ink-600">Belum ada kartu untuk bahasa ini.</p>
        <Link href="/" className="mt-3 inline-block text-sm font-medium text-primary-600 hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  const finished = index >= questions.length;
  if (finished) {
    return (
      <div className="mx-auto max-w-md py-6 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-100">
          <CheckCircle2 className="h-8 w-8 text-primary-600" />
        </div>
        <h2 className="text-xl font-bold text-ink-900">Kuis selesai!</h2>
        <p className="mt-2 text-sm text-ink-500">
          {correct} dari {questions.length} benar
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

  const q = questions[index];

  function handleSelect(opt: string) {
    if (selected || isPending) return;
    setSelected(opt);
    const isCorrect = opt === q.meaning;
    if (isCorrect) setCorrect((c) => c + 1);

    startTransition(async () => {
      const { xpEarned: earned, newlyUnlocked } = await reviewCard(q.id, isCorrect ? "good" : "again");
      setXpEarned((x) => x + earned);
      if (newlyUnlocked.length > 0) setUnlockedAchievements((prev) => [...prev, ...newlyUnlocked]);
      setTimeout(() => {
        setSelected(null);
        setIndex((i) => i + 1);
      }, 700);
    });
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-3 flex items-center justify-between text-sm text-ink-500">
        <span>
          Soal {index + 1} dari {questions.length}
        </span>
        <span className="font-medium text-primary-600">+{xpEarned} XP</span>
      </div>

      <div className="card-shadow-lg rounded-3xl border border-ink-100 bg-white p-8 text-center">
        <p className="text-sm text-ink-500">Apa artinya?</p>
        <p className="mt-4 text-4xl font-bold text-ink-900">{q.word}</p>
        {q.reading && <p className="mt-1 text-ink-500">{q.reading}</p>}
      </div>

      <div className="mt-4 grid gap-2">
        {q.options.map((opt) => {
          let className = "border-ink-200 bg-white hover:border-primary-300";
          if (selected) {
            if (opt === q.meaning) className = "border-emerald-400 bg-emerald-50 text-emerald-800";
            else if (opt === selected) className = "border-rose-400 bg-rose-50 text-rose-800";
            else className = "border-ink-100 bg-ink-50 opacity-50";
          }
          return (
            <button
              key={opt}
              type="button"
              onClick={() => handleSelect(opt)}
              className={`rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-medium transition ${className}`}
            >
              {opt}
            </button>
          );
        })}
      </div>
    </div>
  );
}
