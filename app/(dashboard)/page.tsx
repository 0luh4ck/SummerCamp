"use client";
// app/(dashboard)/page.tsx
// Tableau de bord : statistiques en temps réel.

import { useEffect, useState } from "react";

type Stats = {
  date: string;
  totalChildren: number;
  byCategorie: { categorie: string; count: number }[];
  byTheme: { theme: string; inscrits: number; presents: number; absents: number; excuses: number }[];
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then(setStats);
  }, []);

  if (!stats) return <p>Chargement...</p>;

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Tableau de bord — {stats.date}</h1>

      <section>
        <div className="rounded-xl border border-brand-blue/20 p-4">
          <p className="text-sm opacity-70">Total enfants inscrits</p>
          <p className="text-3xl font-bold text-brand-blue">{stats.totalChildren}</p>
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-medium">Par catégorie</h2>
        <div className="grid grid-cols-3 gap-4">
          {stats.byCategorie.map((c) => (
            <div key={c.categorie} className="rounded-xl border p-4">
              <p className="text-sm opacity-70">{c.categorie}</p>
              <p className="text-2xl font-bold">{c.count}</p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-medium">Par thématique (aujourd'hui)</h2>
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b text-left">
              <th className="py-2">Thématique</th>
              <th>Inscrits</th>
              <th>Présents</th>
              <th>Absents</th>
              <th>Excusés</th>
            </tr>
          </thead>
          <tbody>
            {stats.byTheme.map((t) => (
              <tr key={t.theme} className="border-b">
                <td className="py-2">{t.theme}</td>
                <td>{t.inscrits}</td>
                <td>{t.presents}</td>
                <td>{t.absents}</td>
                <td>{t.excuses}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
