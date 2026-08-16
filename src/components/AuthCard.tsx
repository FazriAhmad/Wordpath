import type { ReactNode } from "react";
import { BookOpen } from "lucide-react";

export const authInputClass =
  "mt-1.5 w-full rounded-lg border border-ink-200 px-3 py-2.5 text-sm text-ink-900 placeholder:text-ink-400 outline-none transition focus:border-primary-500 focus:ring-4 focus:ring-primary-100";

export function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100vh-2rem)] items-center justify-center bg-ink-50 py-10">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <div className="gradient-hero mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl shadow-lg shadow-primary-200">
            <BookOpen className="h-6 w-6 text-white" />
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink-900">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>
        </div>

        <div className="card-shadow-lg rounded-3xl border border-ink-100 bg-white p-6 sm:p-8">{children}</div>

        <p className="mt-6 text-center text-sm text-ink-500">{footer}</p>
      </div>
    </div>
  );
}
