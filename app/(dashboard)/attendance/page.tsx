"use client";
// app/(dashboard)/attendance/page.tsx
// Interface de présence premium : tabs catégorie -> tabs thématique -> grille d'enfants
// avec boutons de statut colorés (Présent/Absent/Excusé) et champ d'excuse fade-in.

import { useEffect, useState } from "react";

type ChildRow = { id: string; nom: string; prenom: string; statut: string | null; motif: string | null };
type ThemeOption = { id: string; nom: string };

const categories = [
  { value: "JUNIORS", label: "Juniors", icon: "🎓" },
  { value: "KIDS2", label: "Kids 2", icon: "👶" },
  { value: "KIDS1", label: "Kids 1", icon: "🧒" },
];

export default function AttendancePage() {
  const [categorie, setCategorie] = useState("JUNIORS");
  const [themes, setThemes] = useState<ThemeOption[]>([]);
  const [themeId, setThemeId] = useState("");
  const [children, setChildren] = useState<ChildRow[]>([]);
  const [isLocked, setIsLocked] = useState(false);
  const [excuseChildId, setExcuseChildId] = useState<string | null>(null);
  const [excuseMotif, setExcuseMotif] = useState("");
  const [serverDate, setServerDate] = useState("");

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
    fetch(`/api/attendance?categorie=${categorie}&themeId=${themeId}`)
      .then((r) => r.json())
      .then((data) => {
        setChildren(data.children);
        setIsLocked(data.isLocked);
        setServerDate(data.date);
      });
  }, [categorie, themeId]);

  async function markAttendance(childId: string, statut: string, motif?: string) {
    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ childId, themeId, date: serverDate, statut, motif }),
    });
    if (res.ok) {
      setChildren((prev) =>
        prev.map((c) => (c.id === childId ? { ...c, statut, motif: motif || null } : c))
      );
      if (statut !== "EXCUSE") {
        setExcuseChildId(null);
        setExcuseMotif("");
      }
    } else {
      const data = await res.json();
      alert(data.error);
    }
  }

  async function unmarkAttendance(childId: string) {
    const res = await fetch("/api/attendance", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ childId, themeId, date: serverDate }),
    });
    if (res.ok) {
      setChildren((prev) =>
        prev.map((c) => (c.id === childId ? { ...c, statut: null, motif: null } : c))
      );
      setExcuseChildId(null);
      setExcuseMotif("");
    } else {
      const data = await res.json();
      alert(data.error);
    }
  }

  function handleExcuse(childId: string) {
    if (excuseChildId === childId) {
      setExcuseChildId(null);
      setExcuseMotif("");
    } else {
      setExcuseChildId(childId);
      setExcuseMotif("");
    }
  }

  function submitExcuse(childId: string) {
    if (!excuseMotif.trim()) return;
    markAttendance(childId, "EXCUSE", excuseMotif);
    setExcuseChildId(null);
    setExcuseMotif("");
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Présence</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>{serverDate || "Chargement..."}</p>
      </div>

      {/* Filtres */}
      <div className="glass-card p-5 space-y-4">
        {/* Catégorie tabs */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-secondary)' }}>
            Catégorie
          </p>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                onClick={() => setCategorie(cat.value)}
                className={`tab-btn flex-1 sm:flex-none justify-center ${categorie === cat.value ? "active" : ""}`}
              >
                <span className="mr-1.5">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Thématique tabs */}
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-secondary)' }}>
            Thématique
          </p>
          <div className="flex flex-wrap gap-2">
            {themes.map((t) => (
              <button
                key={t.id}
                onClick={() => setThemeId(t.id)}
                className={`tab-btn flex-1 sm:flex-none justify-center ${themeId === t.id ? "active" : ""}`}
              >
                {t.nom}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Locked banner */}
      {isLocked && (
        <div className="flex items-center gap-3 rounded-xl p-4"
             style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <span className="text-xl">🔒</span>
          <p className="text-sm font-medium" style={{ color: '#EF4444' }}>
            Cette journée est clôturée. Les modifications sont désactivées.
          </p>
        </div>
      )}

      {/* Children list */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="premium-table">
            <thead>
              <tr>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Statut</th>
                <th className="text-right min-w-[250px]">Actions</th>
              </tr>
            </thead>
            <tbody>
              {children.map((c) => (
                <>
                  <tr key={c.id}>
                    <td className="font-medium whitespace-nowrap" style={{ color: 'var(--fg)' }}>{c.nom}</td>
                    <td className="whitespace-nowrap">{c.prenom}</td>
                    <td className="whitespace-nowrap">
                      {c.statut ? (
                        <span className={`badge ${
                          c.statut === "PRESENT" ? "badge-green" :
                          c.statut === "ABSENT" ? "badge-red" :
                          "badge-orange"
                        }`}>
                          {c.statut === "PRESENT" ? "Présent" : c.statut === "ABSENT" ? "Absent" : "Excusé"}
                        </span>
                      ) : (
                        <span className="text-sm" style={{ color: 'var(--fg-secondary)' }}>—</span>
                      )}
                    </td>
                    <td>
                      <div className="flex flex-wrap sm:flex-nowrap justify-end gap-2">
                        <button
                          disabled={isLocked}
                          onClick={() => c.statut === "PRESENT" ? unmarkAttendance(c.id) : markAttendance(c.id, "PRESENT")}
                          className={`status-btn status-present flex-1 sm:flex-none ${c.statut === "PRESENT" ? "active" : ""}`}
                        >
                          ✓ Présent
                        </button>
                        <button
                          disabled={isLocked}
                          onClick={() => c.statut === "ABSENT" ? unmarkAttendance(c.id) : markAttendance(c.id, "ABSENT")}
                          className={`status-btn status-absent flex-1 sm:flex-none ${c.statut === "ABSENT" ? "active" : ""}`}
                        >
                          ✗ Absent
                        </button>
                        <button
                          disabled={isLocked}
                          onClick={() => c.statut === "EXCUSE" ? unmarkAttendance(c.id) : handleExcuse(c.id)}
                          className={`status-btn status-excuse flex-1 sm:flex-none ${c.statut === "EXCUSE" ? "active" : ""}`}
                        >
                          ⚠ Excusé
                        </button>
                      </div>
                    </td>
                  </tr>
                  {/* Champ d'excuse avec animation fade-in */}
                  {excuseChildId === c.id && (
                    <tr key={`${c.id}-excuse`} className="animate-fade-in">
                      <td colSpan={4} style={{ paddingTop: 0 }}>
                        <div className="flex flex-col sm:flex-row gap-2 pb-2">
                          <input
                            type="text"
                            placeholder="Motif de l'excuse..."
                            className="premium-input flex-1"
                            value={excuseMotif}
                            onChange={(e) => setExcuseMotif(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && submitExcuse(c.id)}
                            autoFocus
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => submitExcuse(c.id)}
                              className="btn-primary flex-1 sm:flex-none"
                              disabled={!excuseMotif.trim()}
                            >
                              Valider
                            </button>
                            <button
                              onClick={() => { setExcuseChildId(null); setExcuseMotif(""); }}
                              className="btn-secondary flex-1 sm:flex-none"
                            >
                              Annuler
                            </button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </>
              ))}
              {children.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-12 text-center" style={{ color: 'var(--fg-secondary)' }}>
                    <span className="text-3xl">📭</span>
                    <p className="mt-2">Aucun enfant inscrit dans cette thématique</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
