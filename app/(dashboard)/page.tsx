"use client";
// app/(dashboard)/page.tsx
// Tableau de bord premium : KPI Cards + grilles responsive + table moderne.

import { useEffect, useState } from "react";

type Stats = {
  date: string;
  totalChildren: number;
  byCategorie: { categorie: string; count: number }[];
  byCategoryAndTheme: { categorie: string; theme: string; inscrits: number; presents: number; absents: number; excuses: number }[];
};

const categorieIcons: Record<string, string> = {
  JUNIORS: "🎓",
  KIDS1: "🧒",
  KIDS2: "👶",
};

const categorieColors: Record<string, string> = {
  JUNIORS: "#2563EB",
  KIDS1: "#8B5CF6",
  KIDS2: "#EC4899",
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    fetch(`/api/dashboard/stats?t=${Date.now()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then(setStats);
  }, []);

  if (!stats) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-brand-blue border-t-transparent"></div>
          <span style={{ color: 'var(--fg-secondary)' }}>Chargement du tableau de bord...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>
          Tableau de bord
        </h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
          Vue d'ensemble — {stats.date}
        </p>
      </div>

      {/* KPI Cards Row */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total enfants */}
        <div className="kpi-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium" style={{ color: 'var(--fg-secondary)' }}>
                Total enfants
              </p>
              <p className="mt-2 text-4xl font-extrabold" style={{ color: 'var(--accent)' }}>
                {stats.totalChildren}
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--fg-secondary)' }}>inscrits au camp</p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-xl"
                 style={{ backgroundColor: 'var(--accent-glow)' }}>
              <span className="text-2xl">👨‍👩‍👧‍👦</span>
            </div>
          </div>
        </div>

        {/* Par catégorie */}
        {stats.byCategorie.map((c) => (
          <div key={c.categorie} className="kpi-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium" style={{ color: 'var(--fg-secondary)' }}>
                  {c.categorie}
                </p>
                <p className="mt-2 text-4xl font-extrabold" style={{ color: categorieColors[c.categorie] || 'var(--accent)' }}>
                  {c.count}
                </p>
                <p className="mt-1 text-xs" style={{ color: 'var(--fg-secondary)' }}>enfants</p>
              </div>
              <div className="flex h-12 w-12 items-center justify-center rounded-xl"
                   style={{ backgroundColor: `${categorieColors[c.categorie]}15` }}>
                <span className="text-2xl">{categorieIcons[c.categorie] || "📌"}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Table thématiques par catégorie */}
      <div className="glass-card overflow-hidden">
        <div className="px-6 py-5" style={{ borderBottom: '1px solid var(--border)' }}>
          <h2 className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>
            Présence détaillée par catégorie et thématique — aujourd'hui
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
            Suivi en temps réel des présences du jour
          </p>
        </div>
        <table className="premium-table">
          <thead>
            <tr>
              <th>Catégorie</th>
              <th>Thématique</th>
              <th>Inscrits</th>
              <th>Présents</th>
              <th>Absents</th>
              <th>Excusés</th>
            </tr>
          </thead>
          <tbody>
            {stats.byCategoryAndTheme.map((t, idx) => (
              <tr key={`${t.categorie}-${t.theme}-${idx}`}>
                <td>
                  <span className="font-bold" style={{ color: categorieColors[t.categorie] || 'var(--accent)' }}>
                    {categorieIcons[t.categorie]} {t.categorie}
                  </span>
                </td>
                <td className="font-medium" style={{ color: 'var(--fg)' }}>{t.theme}</td>
                <td>
                  <span className="badge badge-blue">{t.inscrits}</span>
                </td>
                <td>
                  <span className="badge badge-green">{t.presents}</span>
                </td>
                <td>
                  <span className="badge badge-red">{t.absents}</span>
                </td>
                <td>
                  <span className="badge badge-orange">{t.excuses}</span>
                </td>
              </tr>
            ))}
            {stats.byCategoryAndTheme.length === 0 && (
              <tr>
                <td colSpan={6} className="py-8 text-center" style={{ color: 'var(--fg-secondary)' }}>
                  Aucune donnée de présence pour aujourd'hui
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
