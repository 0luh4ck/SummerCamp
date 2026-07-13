"use client";
// app/(dashboard)/children/new/page.tsx
// Formulaire premium d'ajout d'un enfant avec sélection de sexe (boutons radio stylisés),
// avertissement anti-doublon, catégories et thématiques.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ThemeOption = { id: string; nom: string };

const categories = [
  { value: "JUNIORS", label: "Juniors", icon: "🎓" },
  { value: "KIDS2", label: "Kids 2", icon: "👶" },
  { value: "KIDS1", label: "Kids 1", icon: "🧒" },
];

export default function NewChildPage() {
  const router = useRouter();
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [ecole, setEcole] = useState("");
  const [sexe, setSexe] = useState<"GARCON" | "FILLE">("GARCON");
  const [categorie, setCategorie] = useState("JUNIORS");
  const [availableThemes, setAvailableThemes] = useState<ThemeOption[]>([]);
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);
  const [duplicateWarning, setDuplicateWarning] = useState<any[] | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/themes?categorie=${categorie}`)
      .then((r) => r.json())
      .then((data) => setAvailableThemes(data.themes));
    setSelectedThemes([]);
  }, [categorie]);

  function toggleTheme(themeId: string) {
    setSelectedThemes((prev) =>
      prev.includes(themeId) ? prev.filter((t) => t !== themeId) : [...prev, themeId]
    );
  }

  async function submitChild(confirmedDuplicate: boolean) {
    const res = await fetch("/api/children", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        nom,
        prenom,
        ecole,
        sexe,
        categorie,
        themeIds: selectedThemes,
        confirmedDuplicate,
      }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erreur lors de l'enregistrement");
      return;
    }

    router.push("/children");
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const checkRes = await fetch("/api/children/check-duplicate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nom, prenom, categorie, themeIds: selectedThemes }),
    });
    const checkData = await checkRes.json();

    if (checkData.hasDuplicate) {
      setDuplicateWarning(checkData.matches);
      return;
    }

    await submitChild(false);
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Ajouter un enfant</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
            Remplissez les informations pour inscrire un enfant au camp
          </p>
        </div>
        <button
          type="button"
          onClick={() => router.push("/children")}
          className="flex h-10 w-10 items-center justify-center rounded-full transition-colors"
          style={{ backgroundColor: 'var(--bg-secondary)', color: 'var(--fg-secondary)' }}
          onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'; e.currentTarget.style.color = '#EF4444'; }}
          onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'; e.currentTarget.style.color = 'var(--fg-secondary)'; }}
          title="Annuler et retourner à la liste"
        >
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
        {/* Nom / Prénom */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Nom</label>
            <input
              className="premium-input"
              placeholder="ex: Dupont"
              value={nom}
              onChange={(e) => setNom(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Prénom</label>
            <input
              className="premium-input"
              placeholder="ex: Jean"
              value={prenom}
              onChange={(e) => setPrenom(e.target.value)}
              required
            />
          </div>
        </div>

        {/* École */}
        <div>
          <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>École</label>
          <input
            className="premium-input"
            placeholder="ex: École primaire de Cotonou"
            value={ecole}
            onChange={(e) => setEcole(e.target.value)}
            required
          />
        </div>

        {/* Sexe — boutons radio stylisés */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Sexe</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setSexe("GARCON")}
              className="sexe-radio-btn"
              data-active={sexe === "GARCON" ? "true" : "false"}
              style={{
                borderColor: sexe === "GARCON" ? "#3B82F6" : "var(--border)",
                backgroundColor: sexe === "GARCON" ? "rgba(59, 130, 246, 0.08)" : "transparent",
                boxShadow: sexe === "GARCON" ? "0 0 0 3px rgba(59, 130, 246, 0.15)" : "none",
              }}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full overflow-hidden flex-shrink-0"
                     style={{ backgroundColor: sexe === "GARCON" ? "#DBEAFE" : "var(--bg-secondary)" }}>
                  <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
                    <circle cx="32" cy="26" r="10" fill="#FDE68A" />
                    <path d="M22 20 Q32 10 42 20 Q42 16 32 14 Q22 16 22 20Z" fill="#92400E" />
                    <circle cx="28" cy="25" r="1.5" fill="#1E293B" />
                    <circle cx="36" cy="25" r="1.5" fill="#1E293B" />
                    <path d="M29 30 Q32 33 35 30" stroke="#1E293B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
                    <ellipse cx="32" cy="50" rx="16" ry="12" fill="#3B82F6" />
                  </svg>
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold" style={{ color: sexe === "GARCON" ? "#2563EB" : "var(--fg)" }}>
                    Garçon
                  </p>
                  <p className="text-xs" style={{ color: 'var(--fg-secondary)' }}>Masculin</p>
                </div>
              </div>
              {sexe === "GARCON" && (
                <div className="flex h-5 w-5 items-center justify-center rounded-full"
                     style={{ backgroundColor: '#2563EB' }}>
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
              )}
            </button>

            <button
              type="button"
              onClick={() => setSexe("FILLE")}
              className="sexe-radio-btn"
              data-active={sexe === "FILLE" ? "true" : "false"}
              style={{
                borderColor: sexe === "FILLE" ? "#EC4899" : "var(--border)",
                backgroundColor: sexe === "FILLE" ? "rgba(236, 72, 153, 0.08)" : "transparent",
                boxShadow: sexe === "FILLE" ? "0 0 0 3px rgba(236, 72, 153, 0.15)" : "none",
              }}
            >
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full overflow-hidden flex-shrink-0"
                     style={{ backgroundColor: sexe === "FILLE" ? "#FCE7F3" : "var(--bg-secondary)" }}>
                  <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
                    <circle cx="32" cy="26" r="10" fill="#FDE68A" />
                    <path d="M20 22 Q22 10 32 12 Q42 10 44 22 Q44 18 42 16 L44 28 Q44 30 42 28 L40 22 Q38 14 32 14 Q26 14 24 22 L22 28 Q20 30 20 28 L22 16 Q20 18 20 22Z" fill="#78350F" />
                    <circle cx="28" cy="25" r="1.5" fill="#1E293B" />
                    <circle cx="36" cy="25" r="1.5" fill="#1E293B" />
                    <path d="M29 30 Q32 33 35 30" stroke="#1E293B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
                    <ellipse cx="32" cy="50" rx="16" ry="12" fill="#EC4899" />
                    <circle cx="18" cy="20" r="2" fill="#F472B6" />
                  </svg>
                </div>
                <div className="text-left">
                  <p className="text-sm font-bold" style={{ color: sexe === "FILLE" ? "#EC4899" : "var(--fg)" }}>
                    Fille
                  </p>
                  <p className="text-xs" style={{ color: 'var(--fg-secondary)' }}>Féminin</p>
                </div>
              </div>
              {sexe === "FILLE" && (
                <div className="flex h-5 w-5 items-center justify-center rounded-full"
                     style={{ backgroundColor: '#EC4899' }}>
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                  </svg>
                </div>
              )}
            </button>
          </div>
        </div>

        {/* Catégorie tabs */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Catégorie</label>
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategorie(cat.value)}
                className={`tab-btn flex-1 sm:flex-none justify-center ${categorie === cat.value ? "active" : ""}`}
              >
                <span className="mr-1.5">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Thématiques */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Thématiques</label>
          <div className="flex flex-wrap gap-2">
            {availableThemes.map((theme) => (
              <button
                key={theme.id}
                type="button"
                onClick={() => toggleTheme(theme.id)}
                className={`tab-btn ${selectedThemes.includes(theme.id) ? "active" : ""}`}
              >
                {selectedThemes.includes(theme.id) && <span className="mr-1">✓</span>}
                {theme.nom}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="rounded-xl p-3" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            <p className="text-sm font-medium" style={{ color: '#EF4444' }}>{error}</p>
          </div>
        )}

        <button type="submit" className="btn-primary w-full py-3">
          Enregistrer l'enfant
        </button>
      </form>

      {/* Duplicate warning */}
      {duplicateWarning && (
        <div className="glass-card animate-fade-in p-5" style={{ borderColor: 'rgba(249, 115, 22, 0.3)' }}>
          <div className="flex items-start gap-3">
            <span className="text-2xl">⚠️</span>
            <div className="flex-1">
              <p className="font-semibold" style={{ color: 'var(--fg)' }}>Un enfant similaire existe déjà</p>
              <ul className="mt-2 space-y-1">
                {duplicateWarning.map((m: any) => (
                  <li key={m.id} className="text-sm" style={{ color: 'var(--fg-secondary)' }}>
                    <span className="font-medium" style={{ color: 'var(--fg)' }}>{m.nom} {m.prenom}</span>
                    {" "}— École : {m.ecole} — {m.categorie}
                  </li>
                ))}
              </ul>
              <div className="mt-4 flex gap-3">
                <button onClick={() => submitChild(true)} className="btn-primary">
                  Ajouter quand même
                </button>
                <button onClick={() => setDuplicateWarning(null)} className="btn-secondary">
                  Annuler
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
