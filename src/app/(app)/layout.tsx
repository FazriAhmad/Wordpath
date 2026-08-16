import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AppShell } from "@/components/AppShell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, totalXp: true, currentStreak: true },
  });
  if (!user) redirect("/login");

  return (
    <AppShell name={user.name ?? session.user.email ?? "Pengguna"} totalXp={user.totalXp} currentStreak={user.currentStreak}>
      {children}
    </AppShell>
  );
}
