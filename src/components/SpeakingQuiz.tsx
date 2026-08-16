"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { Volume2, Mic, MicOff, CheckCircle2, AlertCircle } from "lucide-react";
import { reviewCard } from "@/app/actions";
import { speak, startSpeechRecognition, isSpeechRecognitionSupported } from "@/lib/speech";
import { scorePronunciation } from "@/lib/similarity";
import type { AchievementDef } from "@/lib/achievements";

interface Question {
  id: string;
  word: string;
  reading: string | null;
  meaning: string;
  meaningId: string;
  audioText: string;
}

const PASS_THRESHOLD = 0.55;

export function SpeakingQuiz({ questions: initialQuestions, locale }: { questions: Question[]; locale: string }) {
  // reviewCard() bikin Next.js re-render halaman ini, dan page.tsx nge-shuffle soal baru tiap
  // render — bekukan soal di client saat mount pertama biar sesi tidak ganti kartu diam-diam.
  const [questions] = useState(initialQuestions);
  const [supported, setSupported] = useState(true);
  const [index, setIndex] = useState(0);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [score, setScore] = useState<number | null>(null);
  const [micError, setMicError] = useState<string | null>(null);
  const [correct, setCorrect] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [unlockedAchievements, setUnlockedAchievements] = useState<AchievementDef[]>([]);
  const [isPending, startTransition] = useTransition();
  const stopRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    setSupported(isSpeechRecognitionSupported());
  }, []);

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

  if (!supported) {
    return (
      <div className="card-shadow flex items-start gap-2 rounded-3xl border border-amber-200 bg-amber-50 p-6 text-center">
        <AlertCircle className="mx-auto mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
        <div className="mx-auto">
          <p className="text-amber-800">Speech recognition tidak didukung di browser ini. Coba pakai Chrome atau Edge.</p>
          <Link href="/" className="mt-3 inline-block text-sm font-medium text-primary-600 hover:underline">
            Kembali ke Dashboard
          </Link>
        </div>
      </div>
    );
  }

  const finished = index >= questions.length;
  if (finished) {
    return (
      <div className="mx-auto max-w-md py-6 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-amber-100">
          <CheckCircle2 className="h-8 w-8 text-amber-600" />
        </div>
        <h2 className="text-xl font-bold text-ink-900">Latihan bicara selesai!</h2>
        <p className="mt-2 text-sm text-ink-500">
          {correct} dari {questions.length} lulus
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

  function playModel() {
    speak(q.audioText, locale, 0.75);
  }

  function startListening() {
    if (listening) return;
    setTranscript("");
    setScore(null);
    setMicError(null);
    setListening(true);

    const targets = [q.word, q.reading, q.audioText].filter((t): t is string => !!t);
    const stop = startSpeechRecognition(
      locale,
      (text, confidence) => {
        setListening(false);
        setTranscript(text);
        setScore(scorePronunciation(text, targets, confidence));
      },
      (message) => {
        setListening(false);
        setMicError(message);
      },
    );
    stopRef.current = stop;
  }

  function stopListening() {
    stopRef.current?.();
    setListening(false);
  }

  function retry() {
    setScore(null);
    setTranscript("");
  }

  function next() {
    if (score === null || isPending) return;
    const isCorrect = score >= PASS_THRESHOLD;
    if (isCorrect) setCorrect((c) => c + 1);

    startTransition(async () => {
      const { xpEarned: earned, newlyUnlocked } = await reviewCard(q.id, isCorrect ? "good" : "again");
      setXpEarned((x) => x + earned);
      if (newlyUnlocked.length > 0) setUnlockedAchievements((prev) => [...prev, ...newlyUnlocked]);
      setScore(null);
      setTranscript("");
      setIndex((i) => i + 1);
    });
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="mb-3 flex items-center justify-between text-sm text-ink-500">
        <span>
          Soal {index + 1} dari {questions.length}
        </span>
        <span className="font-medium text-amber-600">+{xpEarned} XP</span>
      </div>

      <div className="card-shadow-lg rounded-3xl border border-ink-100 bg-white p-8 text-center">
        <p className="text-sm text-ink-500">Ucapkan kata ini</p>
        <p className="mt-4 text-4xl font-bold text-ink-900">{q.word}</p>
        {q.reading && <p className="mt-1 text-ink-500">{q.reading}</p>}
        <p className="mt-1 text-sm text-primary-600">{q.meaning}</p>

        <button
          type="button"
          onClick={playModel}
          className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-ink-50 px-3 py-1.5 text-xs font-medium text-ink-600 hover:bg-ink-100"
        >
          <Volume2 className="h-3.5 w-3.5" /> Dengar contoh
        </button>

        <div className="mt-8 flex flex-col items-center">
          <button
            type="button"
            onClick={listening ? stopListening : startListening}
            className={`flex h-24 w-24 items-center justify-center rounded-full text-white shadow-xl transition ${
              listening ? "animate-pulse bg-rose-500 shadow-rose-200" : "bg-gradient-to-br from-amber-500 to-orange-600 shadow-amber-200"
            }`}
          >
            {listening ? <MicOff className="h-10 w-10" /> : <Mic className="h-10 w-10" />}
          </button>
          <p className="mt-3 text-sm text-ink-500">{listening ? "Mendengarkan... bicara sekarang" : "Tekan mic untuk bicara"}</p>
        </div>

        {micError && <p className="mt-3 text-sm text-rose-600">{micError}</p>}

        {transcript && (
          <div className="mt-4 rounded-xl bg-ink-50 p-3 text-left">
            <p className="text-xs text-ink-400">Yang terdengar</p>
            <p className="font-medium text-ink-800">{transcript}</p>
          </div>
        )}

        {score !== null && (
          <div className="mt-4">
            <p className={`text-3xl font-bold ${score >= PASS_THRESHOLD ? "text-emerald-600" : "text-rose-500"}`}>
              {Math.round(score * 100)}%
            </p>
            <p className="text-sm text-ink-500">{score >= PASS_THRESHOLD ? "Pelafalan bagus!" : "Coba lagi atau lanjut"}</p>
            <div className="mt-3 flex gap-2">
              {score < PASS_THRESHOLD && (
                <button
                  onClick={retry}
                  className="flex-1 rounded-xl border border-ink-200 px-4 py-2 text-sm font-medium text-ink-700 transition hover:bg-ink-50"
                >
                  Ulangi
                </button>
              )}
              <button
                onClick={next}
                disabled={isPending}
                className="flex-1 rounded-xl bg-primary-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-700 disabled:opacity-50"
              >
                {index + 1 >= questions.length ? "Selesai" : "Lanjut"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
