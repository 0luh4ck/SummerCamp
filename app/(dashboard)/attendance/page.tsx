"use client";
// app/(dashboard)/attendance/page.tsx
// Interface de présence : filtre Catégorie -> Thématique -> liste des enfants.
// Le sélecteur de thématique est alimenté dynamiquement par GET /api/themes?categorie=...

import { useEffect, useState } from "react";

type ChildRow = { id: string; nom: string; prenom: string; statut: string | null; motif: string | null };
type ThemeOption = { id: string; nom: string };

export default function AttendancePage() {
  const [categorie, setCategorie] = useState("JUNIORS");
  const [themes, setThemes] = useState<ThemeOption[]>([]);
  const [themeId, setThemeId] = useState("");
  const [children, setChildren] = useState<ChildRow[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  useEffect(() => {
    fetch(`/api/themes?categorie=${categorie}`)
      .then((r) => r.json())
      .then((data) => {
        setThemes(data.themes);
        setThemeId(data.themes[0]?.id || "");
      });
  }, [categorie]);

  useEffect(() => {
    if (!themeId) return;
    fetch(`/api/attendance?categorie=${categorie}&themeId=${themeId}&date=${today}`)
      .then((r) => r.json())
      .then((data) => {
        setChildren(data.children);
        setIsLocked(data.isLocked);
      });
  }, [categorie, themeId]);

  async function markAttendance(childId: string, statut: string, motif?: string) {
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ childId, themeId, date: today, statut, motif }),
    });
    if (res.ok) {
      setChildren((prev) =>
        prev.map((c) => (c.id === childId ? { ...c, statut, motif: motif || null } : c))
      );
    } else {
      const data = await res.json();
      alert(data.error);
    }
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Présence — {today}</h1>

      <div className="flex gap-3">
        <select value={categorie} onChange={(e) => setCategorie(e.target.value)} className="rounded-md border px-3 py-2 bg-transparent">
          <option value="JUNIORS">Juniors</option>
          <option value="KIDS2">Kids2</option>
          <option value="KIDS1">Kids1</option>
        </select>
        <select value={themeId} onChange={(e) => setThemeId(e.target.value)} className="rounded-md border px-3 py-2 bg-transparent">
          {themes.map((t) => (
            <option key={t.id} value={t.id}>{t.nom}</option>
          ))}
        </select>
      </div>

      {isLocked && (
        <p className="rounded-md bg-red-500/10 p-3 text-sm text-red-500">
          🔒 Cette journée est clôturée. Les modifications sont désactivées.
        </p>
      )}

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">Nom</th>
            <th>Prénom</th>
            <th>Statut</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {children.map((c) => (
            <tr key={c.id} className="border-b">
              <td className="py-2">{c.nom}</td>
              <td>{c.prenom}</td>
              <td>{c.statut ?? "—"}</td>
              <td className="flex gap-2 py-1">
                <button disabled={isLocked} onClick={() => markAttendance(c.id, "PRESENT")} className="rounded border px-2 py-1 disabled:opacity-40">
                  Présent
                </button>
                <button disabled={isLocked} onClick={() => markAttendance(c.id, "ABSENT")} className="rounded border px-2 py-1 disabled:opacity-40">
                  Absent
                </button>
                <button
                  disabled={isLocked}
                  onClick={() => {
                    const motif = prompt("Motif de l'excuse :");
                    if (motif) markAttendance(c.id, "EXCUSE", motif);
                  }}
                  className="rounded border px-2 py-1 disabled:opacity-40"
                >
                  Excusé
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
