"use client";
// app/(dashboard)/children/new/page.tsx
// Formulaire d'ajout d'un enfant, avec avertissement anti-doublon (non bloquant).
// Les thématiques proposées (et leurs vrais IDs en base) viennent de GET /api/themes?categorie=...

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type ThemeOption = { id: string; nom: string };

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

    // Étape 1 : vérification anti-doublon (avertissement, pas de blocage)
    const checkRes = await fetch("/api/children/check-duplicate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nom, prenom, categorie, themeIds: selectedThemes }),
    });
    const checkData = await checkRes.json();

    if (checkData.hasDuplicate) {
      setDuplicateWarning(checkData.matches);
      return; // on attend la confirmation de l'utilisateur
    }

    await submitChild(false);
  }

  return (
    <div className="max-w-lg space-y-4">
      <h1 className="text-2xl font-semibold">Ajouter un enfant</h1>

      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          placeholder="Nom"
          className="w-full rounded-md border px-3 py-2 bg-transparent"
          value={nom}
          onChange={(e) => setNom(e.target.value)}
          required
        />
        <input
          placeholder="Prénom"
          className="w-full rounded-md border px-3 py-2 bg-transparent"
          value={prenom}
          onChange={(e) => setPrenom(e.target.value)}
          required
        />
        <input
          placeholder="École"
          className="w-full rounded-md border px-3 py-2 bg-transparent"
          value={ecole}
          onChange={(e) => setEcole(e.target.value)}
          required
        />

        <select
          className="w-full rounded-md border px-3 py-2 bg-transparent"
          value={categorie}
          onChange={(e) => setCategorie(e.target.value)}
        >
          <option value="JUNIORS">Juniors</option>
          <option value="KIDS2">Kids2</option>
          <option value="KIDS1">Kids1</option>
        </select>

        <div>
          <p className="mb-1 text-sm">Thématiques</p>
          <div className="flex flex-wrap gap-3">
            {availableThemes.map((theme) => (
              <label key={theme.id} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={selectedThemes.includes(theme.id)}
                  onChange={() => toggleTheme(theme.id)}
                />
                {theme.nom}
              </label>
            ))}
          </div>
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button type="submit" className="rounded-md bg-brand-blue px-4 py-2 text-white">
          Enregistrer
        </button>
      </form>

      {duplicateWarning && (
        <div className="rounded-xl border border-yellow-500 bg-yellow-500/10 p-4">
          <p className="mb-2 font-medium">⚠️ Un enfant similaire existe déjà :</p>
          <ul className="mb-3 list-disc pl-5 text-sm">
            {duplicateWarning.map((m: any) => (
              <li key={m.id}>
                {m.nom} {m.prenom} — École : {m.ecole} — {m.categorie}
              </li>
            ))}
          </ul>
          <div className="flex gap-3">
            <button
              onClick={() => submitChild(true)}
              className="rounded-md bg-brand-blue px-4 py-2 text-white"
            >
              Ajouter quand même
            </button>
            <button
              onClick={() => setDuplicateWarning(null)}
              className="rounded-md border px-4 py-2"
            >
              Annuler
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
