"use client";
// app/(dashboard)/exports/page.tsx
// Exports CSV premium — par thématique et bilan global.

import { useEffect, useState } from "react";

type ThemeOption = { id: string; nom: string };

export default function ExportsPage() {
  const [themes, setThemes] = useState<ThemeOption[]>([]);
  const [themeId, setThemeId] = useState("");
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    fetch("/api/themes")
      .then((r) => r.json())
      .then((data) => {
        setThemes(data.themes);
        setThemeId(data.themes[0]?.id || "");
      });
  }, []);

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Exports CSV</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
          Téléchargez les données de présence en format CSV
        </p>
      </div>

      {/* Export par thématique */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl"
               style={{ backgroundColor: 'var(--accent-glow)' }}>
            <span className="text-2xl">📊</span>
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>Export par thématique</h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
              Accessible aux Superviseurs et au Superuser
            </p>
          </div>
        </div>
        <select value={themeId} onChange={(e) => setThemeId(e.target.value)} className="premium-select">
          {themes.map((t) => (
            <option key={t.id} value={t.id}>{t.nom}</option>
          ))}
        </select>
        <a
          href={`/api/export/theme?themeId=${themeId}&date=${today}`}
          className="btn-primary inline-flex"
        >
          📥 Télécharger le CSV
        </a>
      </div>

      {/* Bilan global */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl"
               style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)' }}>
            <span className="text-2xl">📋</span>
          </div>
          <div className="flex-1">
            <h2 className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>Bilan global (matrice)</h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
              Réservé au Superuser — Vue d'ensemble complète
            </p>
          </div>
        </div>
        <a
          href={`/api/export/global?date=${today}`}
          className="btn-primary inline-flex"
        >
          📥 Télécharger le CSV
        </a>
      </div>
    </div>
  );
}
