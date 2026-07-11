// app/(dashboard)/layout.tsx
// Layout commun du dashboard : navigation + bouton bascule Mode Clair/Sombre.

import type { ReactNode } from "react";
import Link from "next/link";
import ThemeToggle from "@/components/ThemeToggle";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-brand-blue/20 px-6 py-4">
        <nav className="flex gap-4 text-sm">
          <Link href="/" className="font-semibold text-brand-blue">SummerCamp</Link>
          <Link href="/children">Enfants</Link>
          <Link href="/attendance">Présence</Link>
          <Link href="/close-day">Clôture du jour</Link>
          <Link href="/exports">Exports CSV</Link>
          <Link href="/users">Comptes</Link>
          <Link href="/audit">Journal d'audit</Link>
        </nav>
        <ThemeToggle />
      </header>
      <main className="p-6">{children}</main>
    </div>
  );
}
