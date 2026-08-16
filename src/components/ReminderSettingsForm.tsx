"use client";

import { useState, useTransition } from "react";
import { updateReminderSettings } from "@/app/actions";

export function ReminderSettingsForm({
  initialEnabled,
  initialTime,
}: {
  initialEnabled: boolean;
  initialTime: string;
}) {
  const [enabled, setEnabled] = useState(initialEnabled);
  const [time, setTime] = useState(initialTime);
  const [saved, setSaved] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission | "unsupported">(
    typeof window !== "undefined" && "Notification" in window ? Notification.permission : "unsupported",
  );
  const [isPending, startTransition] = useTransition();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaved(false);

    if (enabled && "Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().then((p) => setPermission(p));
    }

    startTransition(async () => {
      await updateReminderSettings(enabled, time);
      setSaved(true);
    });
  }

  return (
    <form onSubmit={handleSubmit} className="mt-4 space-y-4">
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={enabled}
          onChange={(e) => setEnabled(e.target.checked)}
          className="h-4 w-4 rounded border-ink-300 text-primary-600 focus:ring-primary-500"
        />
        Aktifkan pengingat harian
      </label>

      <div>
        <label className="block text-sm font-medium text-ink-700">Waktu</label>
        <input
          type="time"
          value={time}
          onChange={(e) => setTime(e.target.value)}
          disabled={!enabled}
          className="mt-1.5 rounded-lg border border-ink-200 px-3 py-2.5 text-sm outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100 disabled:opacity-50"
        />
      </div>

      {permission === "unsupported" && (
        <p className="text-sm text-amber-600">Browser ini tidak mendukung notifikasi.</p>
      )}
      {permission === "denied" && (
        <p className="text-sm text-rose-600">Izin notifikasi ditolak. Aktifkan lewat pengaturan browser.</p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="rounded-xl bg-primary-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-primary-700 disabled:opacity-50"
      >
        {isPending ? "Menyimpan..." : "Simpan"}
      </button>
      {saved && <span className="ml-3 text-sm text-emerald-600">Tersimpan</span>}
    </form>
  );
}
