"use client";

import { useState, type ReactNode } from "react";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";
import { ReminderChecker } from "./ReminderChecker";

interface AppShellProps {
  name: string;
  totalXp: number;
  currentStreak: number;
  children: ReactNode;
}

export function AppShell({ name, totalXp, currentStreak, children }: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-ink-50">
      <ReminderChecker />
      <Sidebar name={name} totalXp={totalXp} currentStreak={currentStreak} open={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar onMenu={() => setSidebarOpen(true)} totalXp={totalXp} currentStreak={currentStreak} />
        <main className="flex-1 overflow-auto p-4 sm:p-6">{children}</main>
      </div>
    </div>
  );
}
