"use client";
// app/(dashboard)/children/page.tsx
// Liste des enfants premium avec pagination + recherche + actions.

import { useEffect, useState } from "react";
import Link from "next/link";

type Child = {
  id: string;
  nom: string;
  prenom: string;
  ecole: string;
  categorie: string;
  themes: { theme: { nom: string } }[];
};

const categorieColors: Record<string, string> = {
  JUNIORS: "badge-blue",
  KIDS1: "badge-orange",
  KIDS2: "badge-red",
};

export default function ChildrenPage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "25" });
    if (search) params.set("search", search);

    fetch(`/api/children?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setChildren(data.children);
        setTotalPages(data.pagination.totalPages);
      });
  }, [page, search]);

  async function handleDelete(id: string) {
    if (!confirm("Voulez-vous vraiment supprimer cet enfant ?")) return;
    
    const res = await fetch(`/api/children/${id}`, { method: "DELETE" });
    if (res.ok) {
      setChildren((prev) => prev.filter((c) => c.id !== id));
    } else {
      alert("Erreur lors de la suppression. Vérifiez que vous avez les droits (Superviseur ou Superuser).");
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Enfants</h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
            Gestion des inscriptions au camp
          </p>
        </div>
        <Link href="/children/new" className="btn-primary">
          <span>+</span> Ajouter un enfant
        </Link>
      </div>

      {/* Search */}
      <div className="max-w-md">
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-lg">🔍</span>
          <input
            placeholder="Rechercher par nom, prénom ou école..."
            className="premium-input pl-10"
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
          />
        </div>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <table className="premium-table">
          <thead>
            <tr>
              <th>Nom</th>
              <th>Prénom</th>
              <th>École</th>
              <th>Catégorie</th>
              <th>Thématiques</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {children.map((c) => (
              <tr key={c.id}>
                <td className="font-medium" style={{ color: 'var(--fg)' }}>{c.nom}</td>
                <td>{c.prenom}</td>
                <td style={{ color: 'var(--fg-secondary)' }}>{c.ecole}</td>
                <td>
                  <span className={`badge ${categorieColors[c.categorie] || "badge-blue"}`}>
                    {c.categorie}
                  </span>
                </td>
                <td>
                  <div className="flex flex-wrap gap-1">
                    {c.themes.map((t, i) => (
                      <span key={i} className="badge badge-blue">{t.theme.nom}</span>
                    ))}
                  </div>
                </td>
                <td className="text-right">
                  <button
                    onClick={() => handleDelete(c.id)}
                    className="btn-danger"
                  >
                    Supprimer
                  </button>
                </td>
              </tr>
            ))}
            {children.length === 0 && (
              <tr>
                <td colSpan={6} className="py-12 text-center" style={{ color: 'var(--fg-secondary)' }}>
                  <span className="text-3xl">📭</span>
                  <p className="mt-2">Aucun enfant trouvé</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-center gap-3 text-sm">
        <button
          disabled={page <= 1}
          onClick={() => setPage((p) => p - 1)}
          className="btn-secondary disabled:opacity-40"
        >
          ← Précédent
        </button>
        <span className="font-medium" style={{ color: 'var(--fg-secondary)' }}>
          Page {page} / {totalPages}
        </span>
        <button
          disabled={page >= totalPages}
          onClick={() => setPage((p) => p + 1)}
          className="btn-secondary disabled:opacity-40"
        >
          Suivant →
        </button>
      </div>
    </div>
  );
}
