"use client";
// app/(dashboard)/exports/page.tsx
// CSV 1 "Par Thématique" (Superviseur + Superuser) et CSV 2 "Bilan Global" (Superuser uniquement).
// Le sélecteur de thématique est alimenté dynamiquement par GET /api/themes.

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
    <div className="max-w-lg space-y-8">
      <h1 className="text-2xl font-semibold">Exports CSV</h1>

      <section className="space-y-2 rounded-xl border p-4">
        <h2 className="font-medium">Export par thématique</h2>
        <p className="text-sm opacity-70">Accessible aux Superviseurs et au Superuser.</p>
        <select value={themeId} onChange={(e) => setThemeId(e.target.value)} className="w-full rounded-md border px-3 py-2 bg-transparent">
          {themes.map((t) => (
            <option key={t.id} value={t.id}>{t.nom}</option>
          ))}
        </select>
        <a
          href={`/api/export/theme?themeId=${themeId}&date=${today}`}
          className="inline-block rounded-md bg-brand-blue px-4 py-2 text-white"
        >
          Télécharger le CSV
        </a>
      </section>

      <section className="space-y-2 rounded-xl border p-4">
        <h2 className="font-medium">Bilan global (matrice)</h2>
        <p className="text-sm opacity-70">Réservé au Superuser.</p>
        <a
          href={`/api/export/global?date=${today}`}
          className="inline-block rounded-md bg-brand-blue px-4 py-2 text-white"
        >
          Télécharger le CSV
        </a>
      </section>
    </div>
  );
}
