"use client";
// app/(dashboard)/children/page.tsx
// Liste des enfants avec pagination + recherche.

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
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Enfants</h1>
        <Link href="/children/new" className="rounded-md bg-brand-blue px-4 py-2 text-white">
          + Ajouter un enfant
        </Link>
      </div>

      <input
        placeholder="Rechercher par nom, prénom ou école..."
        className="w-full max-w-md rounded-md border px-3 py-2 bg-transparent"
        value={search}
        onChange={(e) => {
          setPage(1);
          setSearch(e.target.value);
        }}
      />

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">Nom</th>
            <th>Prénom</th>
            <th>École</th>
            <th>Catégorie</th>
            <th>Thématiques</th>
            <th className="text-right">Actions</th>
          </tr>
        </thead>
        <tbody>
          {children.map((c) => (
            <tr key={c.id} className="border-b">
              <td className="py-2">{c.nom}</td>
              <td>{c.prenom}</td>
              <td>{c.ecole}</td>
              <td>{c.categorie}</td>
              <td>{c.themes.map((t) => t.theme.nom).join(", ")}</td>
              <td className="text-right">
                <button
                  onClick={() => handleDelete(c.id)}
                  className="text-red-500 hover:text-red-700 text-sm font-medium"
                >
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex items-center gap-2 text-sm">
        <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded border px-3 py-1 disabled:opacity-40">
          Précédent
        </button>
        <span>Page {page} / {totalPages}</span>
        <button disabled={page >= totalPages} onClick={() => setPage((p) => p + 1)} className="rounded border px-3 py-1 disabled:opacity-40">
          Suivant
        </button>
      </div>
    </div>
  );
}
