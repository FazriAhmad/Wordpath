"use client";

import { Menu, Zap, Flame } from "lucide-react";
import { signOut } from "next-auth/react";

interface TopbarProps {
  onMenu: () => void;
  totalXp: number;
  currentStreak: number;
}

export function Topbar({ onMenu, totalXp, currentStreak }: TopbarProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-ink-100 bg-white/80 px-4 py-3 backdrop-blur-lg sm:px-6">
      <button type="button" onClick={onMenu} className="rounded-xl p-2 text-ink-600 transition hover:bg-ink-100 lg:hidden">
        <Menu className="h-5 w-5" />
      </button>

      <div className="min-w-0 flex-1" />

      <div className="flex items-center gap-1.5 rounded-full bg-amber-50 px-2.5 py-1.5 text-amber-700">
        <Zap className="h-3.5 w-3.5" />
        <span className="text-xs font-bold">{totalXp} XP</span>
      </div>

      <div className="flex items-center gap-1.5 rounded-full bg-orange-50 px-2.5 py-1.5 text-orange-600">
        <Flame className="h-3.5 w-3.5" />
        <span className="text-xs font-bold">{currentStreak}</span>
      </div>

      <button
        type="button"
        onClick={() => signOut({ callbackUrl: "/login" })}
        className="rounded-md border border-ink-200 px-3 py-1.5 text-xs font-medium text-ink-600 transition hover:bg-ink-50"
      >
        Keluar
      </button>
    </header>
  );
}
