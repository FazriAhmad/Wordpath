import { redirect } from "next/navigation";
import Link from "next/link";
import { Settings } from "lucide-react";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ReminderSettingsForm } from "@/components/ReminderSettingsForm";

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user) redirect("/login");
  const userId = session.user.id;

  const user = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { reminderEnabled: true, reminderTime: true },
  });

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink-100 text-ink-600">
          <Settings className="h-6 w-6" />
        </div>
        <h1 className="flex-1 text-xl font-bold text-ink-900">Pengaturan</h1>
        <Link href="/" className="text-sm font-medium text-primary-600 hover:underline">
          Kembali ke Dashboard
        </Link>
      </div>

      <section className="card-shadow rounded-3xl border border-ink-100 bg-white p-5">
        <h2 className="font-semibold text-ink-900">Pengingat Belajar</h2>
        <p className="mt-1 text-sm text-ink-500">
          Dapatkan notifikasi browser setiap hari kalau belum belajar. Cuma jalan selama tab aplikasi ini terbuka.
        </p>
        <ReminderSettingsForm initialEnabled={user.reminderEnabled} initialTime={user.reminderTime} />
      </section>
    </div>
  );
}
