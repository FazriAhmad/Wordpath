"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { reviewCard } from "@/app/actions";
import { checkWrittenAnswer } from "@/lib/answer-check";
import type { AchievementDef } from "@/lib/achievements";

interface Question {
  id: string;
  word: string;
  reading: string | null;
  meaning: string;
  meaningId: string;
}

export function WritingQuiz({ questions: initialQuestions }: { questions: Question[] }) {
  // reviewCard() bikin Next.js re-render halaman ini, dan page.tsx nge-shuffle soal baru tiap
  // render — bekukan soal di client saat mount pertama biar sesi tidak ganti kartu diam-diam.
  const [questions] = useState(initialQuestions);
  const [index, setIndex] = useState(0);
  const [input, setInput] = useState("");
  const [submitted, setSubmitted] = useState<{ isCorrect: boolean } | null>(null);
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
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-sky-100">
          <CheckCircle2 className="h-8 w-8 text-sky-600" />
        </div>
        <h2 className="text-xl font-bold text-ink-900">Kuis menulis selesai!</h2>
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

  function submit() {
    if (submitted || isPending || !input.trim()) return;
    const isCorrect = checkWrittenAnswer(input, q);
    setSubmitted({ isCorrect });
    if (isCorrect) setCorrect((c) => c + 1);

    startTransition(async () => {
      const { xpEarned: earned, newlyUnlocked } = await reviewCard(q.id, isCorrect ? "good" : "again");
      setXpEarned((x) => x + earned);
      if (newlyUnlocked.length > 0) setUnlockedAchievements((prev) => [...prev, ...newlyUnlocked]);
      setTimeout(() => {
        setSubmitted(null);
        setInput("");
        setIndex((i) => i + 1);
      }, 900);
    });
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-3 flex items-center justify-between text-sm text-ink-500">
        <span>
          Soal {index + 1} dari {questions.length}
        </span>
        <span className="font-medium text-sky-600">+{xpEarned} XP</span>
      </div>

      <div className="card-shadow-lg rounded-3xl border border-ink-100 bg-white p-8 text-center">
        <p className="text-sm text-ink-500">Ketik cara baca/eja kata ini</p>
        <p className="mt-4 text-4xl font-bold text-ink-900">{q.word}</p>
        <p className="mt-2 text-ink-600">{q.meaning}</p>
        <p className="text-sm text-ink-400">{q.meaningId}</p>
      </div>

      <div className="mt-4 space-y-3">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit()}
          disabled={!!submitted}
          placeholder="Ketik jawaban..."
          autoFocus
          className={`w-full rounded-2xl border-2 px-4 py-3.5 text-center text-lg outline-none transition focus:ring-4 ${
            submitted
              ? submitted.isCorrect
                ? "border-emerald-400 bg-emerald-50 focus:ring-emerald-100"
                : "border-rose-400 bg-rose-50 focus:ring-rose-100"
              : "border-ink-200 focus:border-sky-400 focus:ring-sky-100"
          }`}
        />
        {!submitted && (
          <button
            onClick={submit}
            disabled={!input.trim()}
            className="w-full rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-sky-700 disabled:opacity-50"
          >
            Periksa Jawaban
          </button>
        )}
        {submitted && !submitted.isCorrect && (
          <p className="text-center text-sm text-rose-600">
            Jawaban benar: <span className="font-semibold">{q.reading ?? q.word}</span>
          </p>
        )}
      </div>
    </div>
  );
}
