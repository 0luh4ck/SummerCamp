"use client";
// app/(dashboard)/children/new/page.tsx
// Formulaire d'ajout d'un enfant premium, avec avertissement anti-doublon.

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
      <div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Ajouter un enfant</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
          Remplissez les informations pour inscrire un enfant au camp
        </p>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="glass-card p-6 space-y-5">
        <div className="grid grid-cols-2 gap-4">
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

        {/* Catégorie tabs */}
        <div>
          <label className="mb-2 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Catégorie</label>
          <div className="flex gap-2">
            {categories.map((cat) => (
              <button
                key={cat.value}
                type="button"
                onClick={() => setCategorie(cat.value)}
                className={`tab-btn ${categorie === cat.value ? "active" : ""}`}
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
