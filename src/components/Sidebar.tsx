"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Brain,
  Headphones,
  PenTool,
  Mic,
  ListChecks,
  Sparkles,
  Heart,
  Layers,
  Search,
  Trophy,
  Settings,
  Flame,
  BookOpen,
  X,
} from "lucide-react";
import { levelFromXp } from "@/lib/xp";

const nav = [
  { href: "/", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/study", icon: Brain, label: "Spaced Repetition" },
  { href: "/listening", icon: Headphones, label: "Kuis Listening" },
  { href: "/writing", icon: PenTool, label: "Kuis Menulis" },
  { href: "/speaking", icon: Mic, label: "Latihan Bicara" },
  { href: "/quiz", icon: ListChecks, label: "Kuis Pilihan Ganda" },
  { href: "/personalized", icon: Sparkles, label: "Personalisasi" },
  { href: "/favorites", icon: Heart, label: "Favorit" },
  { href: "/decks", icon: Layers, label: "Deck Saya" },
  { href: "/vocabulary", icon: Search, label: "Cari Kosakata" },
  { href: "/achievements", icon: Trophy, label: "Achievement" },
  { href: "/settings", icon: Settings, label: "Pengaturan" },
];

interface SidebarProps {
  name: string;
  totalXp: number;
  currentStreak: number;
  open?: boolean;
  onClose?: () => void;
}

export function Sidebar({ name, totalXp, currentStreak, open, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { level, xp, xpToNextLevel } = levelFromXp(totalXp);

  const content = (
    <div className="flex h-full flex-col">
      <div className="flex items-center gap-3 border-b border-ink-100 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-2xl gradient-hero shadow-lg shadow-primary-200">
          <BookOpen className="h-5 w-5 text-white" />
        </div>
        <div className="min-w-0 flex-1">
          <h1 className="truncate text-base font-bold text-ink-900">Bahasa</h1>
          <p className="text-xs text-ink-400">Platform Belajar Bahasa</p>
        </div>
        {onClose && (
          <button type="button" onClick={onClose} className="rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>

      <div className="mx-4 mt-4 rounded-2xl border border-primary-100 bg-gradient-to-br from-primary-50 to-white p-3">
        <div className="flex items-center justify-between">
          <div className="min-w-0">
            <p className="text-xs text-ink-500">Level {level}</p>
            <p className="truncate text-sm font-semibold text-ink-800">{name}</p>
          </div>
          <div className="flex shrink-0 items-center gap-1 rounded-full bg-orange-100 px-2.5 py-1 text-orange-600">
            <Flame className="h-3.5 w-3.5" />
            <span className="text-xs font-bold">{currentStreak}</span>
          </div>
        </div>
        <div className="mt-2">
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-ink-200">
            <div className="gradient-xp h-full rounded-full" style={{ width: `${Math.min(100, (xp / xpToNextLevel) * 100)}%` }} />
          </div>
          <p className="mt-1 text-[10px] text-ink-400">
            {xp} / {xpToNextLevel} XP
          </p>
        </div>
      </div>

      <nav className="mt-3 flex-1 space-y-0.5 overflow-y-auto px-3 pb-4">
        {nav.map((item) => {
          const active = item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-primary-50 text-primary-700" : "text-ink-500 hover:bg-ink-50 hover:text-ink-800"
              }`}
            >
              <item.icon className={`h-4.5 w-4.5 shrink-0 ${active ? "text-primary-600" : ""}`} />
              <span className="flex-1">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-ink-100 bg-white lg:block">{content}</aside>

      {open && (
        <>
          <div className="fixed inset-0 z-40 bg-ink-900/40 backdrop-blur-sm lg:hidden" onClick={onClose} />
          <aside className="fixed inset-y-0 left-0 z-50 w-72 bg-white shadow-2xl lg:hidden">{content}</aside>
        </>
      )}
    </>
  );
}
