import { redirect } from "next/navigation";
import Link from "next/link";
import { Trophy, Lock } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ACHIEVEMENTS } from "@/lib/achievements";

export default async function AchievementsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const unlockedRows = await prisma.userAchievement.findMany({
    where: { userId },
    select: { achievementId: true, unlockedAt: true },
  });
  const unlockedMap = new Map(unlockedRows.map((r) => [r.achievementId, r.unlockedAt]));

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-500">
          <Trophy className="h-6 w-6" />
        </div>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-ink-900">Achievement</h1>
          <p className="text-sm text-ink-500">
            {unlockedMap.size} dari {ACHIEVEMENTS.length} terbuka
          </p>
        </div>
        <Link href="/" className="text-sm font-medium text-primary-600 hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ACHIEVEMENTS.map((a) => {
          const unlockedAt = unlockedMap.get(a.id);
          const unlocked = !!unlockedAt;
          return (
            <div
              key={a.id}
              className={`card-shadow flex items-start gap-3 rounded-2xl border p-4 ${
                unlocked ? "border-amber-200 bg-gradient-to-br from-amber-50 to-white" : "border-ink-100 bg-white opacity-60"
              }`}
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-2xl">
                {unlocked ? a.icon : <Lock className="h-5 w-5 text-ink-400" />}
              </span>
              <div>
                <p className="font-semibold text-ink-900">{a.title}</p>
                <p className="text-sm text-ink-500">{a.description}</p>
                <p className="mt-1 text-xs font-medium text-amber-600">+{a.xpReward} XP</p>
                {unlocked && unlockedAt && (
                  <p className="mt-1 text-xs text-ink-400">
                    Terbuka {unlockedAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
