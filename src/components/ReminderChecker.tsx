"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { getReminderStatus } from "@/app/actions";

const POLL_INTERVAL_MS = 30_000;

function todayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function currentHHmm(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

// ponytail: cek jam lokal browser vs reminderTime setiap 30 detik selagi tab terbuka.
// Tidak pakai service worker/push, jadi tidak jalan kalau tab/browser tertutup — cukup buat
// MVP, upgrade ke Web Push kalau nanti perlu pengingat sungguhan di background.
export function ReminderChecker() {
  const { status } = useSession();

  useEffect(() => {
    if (status !== "authenticated") return;
    if (typeof window === "undefined" || !("Notification" in window)) return;

    async function check() {
      if (Notification.permission !== "granted") return;

      const dedupeKey = `bahasa-reminder-shown-${todayKey()}`;
      if (localStorage.getItem(dedupeKey)) return;

      const { enabled, time, studiedToday } = await getReminderStatus();
      if (!enabled || studiedToday) return;
      if (currentHHmm() !== time) return;

      new Notification("Waktunya belajar!", {
        body: "Sudah waktunya sesi belajar hari ini. Yuk lanjutkan streak-mu.",
      });
      localStorage.setItem(dedupeKey, "1");
    }

    check();
    const interval = setInterval(check, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [status]);

  return null;
}
