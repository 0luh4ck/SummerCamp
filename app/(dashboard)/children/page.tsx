"use client";
// app/(dashboard)/children/page.tsx
// Gestion des enfants — grille de cartes premium avec recherche temps réel,
// filtres par catégorie, avatars garçon/fille, et actions contextuelles.

import { useEffect, useState } from "react";
import Link from "next/link";

type Child = {
  id: string;
  nom: string;
  prenom: string;
  ecole: string;
  categorie: string;
  sexe: string;
  themes: { theme: { nom: string } }[];
};

type UserInfo = { role: string } | null;

const CATEGORIES = [
  { value: "", label: "Tous", icon: "👥" },
  { value: "JUNIORS", label: "Juniors", icon: "🎓" },
  { value: "KIDS1", label: "Kids 1", icon: "🧒" },
  { value: "KIDS2", label: "Kids 2", icon: "👶" },
];

const categorieColors: Record<string, { bg: string; text: string; label: string }> = {
  JUNIORS: { bg: "rgba(37, 99, 235, 0.1)", text: "#2563EB", label: "Juniors" },
  KIDS1:   { bg: "rgba(16, 185, 129, 0.1)", text: "#10B981", label: "Kids 1" },
  KIDS2:   { bg: "rgba(249, 115, 22, 0.1)", text: "#F97316", label: "Kids 2" },
};

/* ---------- Avatar SVG Components ---------- */
function BoyAvatar() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
      <circle cx="32" cy="32" r="30" fill="#DBEAFE" />
      <circle cx="32" cy="26" r="12" fill="#93C5FD" />
      <ellipse cx="32" cy="54" rx="18" ry="14" fill="#3B82F6" />
      <circle cx="32" cy="26" r="10" fill="#FDE68A" />
      <path d="M22 20 Q32 10 42 20 Q42 16 32 14 Q22 16 22 20Z" fill="#92400E" />
      <circle cx="28" cy="25" r="1.5" fill="#1E293B" />
      <circle cx="36" cy="25" r="1.5" fill="#1E293B" />
      <path d="M29 30 Q32 33 35 30" stroke="#1E293B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

function GirlAvatar() {
  return (
    <svg viewBox="0 0 64 64" fill="none" className="h-full w-full">
      <circle cx="32" cy="32" r="30" fill="#FCE7F3" />
      <circle cx="32" cy="26" r="12" fill="#F9A8D4" />
      <ellipse cx="32" cy="54" rx="18" ry="14" fill="#EC4899" />
      <circle cx="32" cy="26" r="10" fill="#FDE68A" />
      <path d="M20 22 Q22 10 32 12 Q42 10 44 22 Q44 18 42 16 L44 28 Q44 30 42 28 L40 22 Q38 14 32 14 Q26 14 24 22 L22 28 Q20 30 20 28 L22 16 Q20 18 20 22Z" fill="#78350F" />
      <circle cx="28" cy="25" r="1.5" fill="#1E293B" />
      <circle cx="36" cy="25" r="1.5" fill="#1E293B" />
      <path d="M29 30 Q32 33 35 30" stroke="#1E293B" strokeWidth="1.2" fill="none" strokeLinecap="round" />
      <circle cx="18" cy="20" r="2" fill="#F472B6" />
    </svg>
  );
}

export default function ChildrenPage() {
  const [children, setChildren] = useState<Child[]>([]);
  const [search, setSearch] = useState("");
  const [catFilter, setCatFilter] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [user, setUser] = useState<UserInfo>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : null))
      .then(setUser)
      .catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "50" });
    if (search) params.set("search", search);
    if (catFilter) params.set("categorie", catFilter);

    fetch(`/api/children?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setChildren(data.children);
        setTotalPages(data.pagination.totalPages);
        setTotalCount(data.pagination.total);
      });
  }, [page, search, catFilter]);

  async function handleDelete(id: string) {
    if (!confirm("Voulez-vous vraiment supprimer cet enfant ?")) return;
    const res = await fetch(`/api/children/${id}`, { method: "DELETE" });
    if (res.ok) {
      setChildren((prev) => prev.filter((c) => c.id !== id));
      setTotalCount((prev) => prev - 1);
    } else {
      alert("Erreur lors de la suppression. Vérifiez vos droits.");
    }
  }

  const canManage = user && (user.role === "SUPERUSER" || user.role === "SUPERVISEUR");

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>
            Gestion des enfants
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
            {totalCount} enfant{totalCount !== 1 ? "s" : ""} inscrits au camp
          </p>
        </div>
        <Link href="/children/new" className="btn-primary">
          <span className="text-lg">+</span> Ajouter un enfant
        </Link>
      </div>

      {/* Search & Filters Bar */}
      <div className="glass-card p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          {/* Search Input */}
          <div className="relative flex-1">
            <svg
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
              style={{ color: 'var(--fg-secondary)' }}
              fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round"
                d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
            </svg>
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

          {/* Category Filters */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.value}
                onClick={() => {
                  setPage(1);
                  setCatFilter(cat.value);
                }}
                className={`tab-btn ${catFilter === cat.value ? "active" : ""}`}
              >
                <span className="mr-1">{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Children Grid */}
      {children.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {children.map((child) => {
            const cat = categorieColors[child.categorie] || categorieColors.JUNIORS;
            return (
              <div
                key={child.id}
                className="child-card group"
              >
                {/* Top accent */}
                <div
                  className="absolute top-0 left-0 right-0 h-1 rounded-t-2xl"
                  style={{ background: cat.text }}
                />

                {/* Header: Avatar + Info */}
                <div className="flex items-start gap-3 p-5 pb-3">
                  {/* Avatar */}
                  <div className="h-12 w-12 flex-shrink-0 rounded-full overflow-hidden"
                       style={{ border: `2px solid ${cat.text}20` }}>
                    {child.sexe === "FILLE" ? <GirlAvatar /> : <BoyAvatar />}
                  </div>

                  {/* Name & School */}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-base font-bold leading-tight" style={{ color: 'var(--fg)' }}>
                      {child.prenom} {child.nom}
                    </h3>
                    <p className="mt-0.5 truncate text-xs" style={{ color: 'var(--fg-secondary)' }}>
                      🏫 {child.ecole}
                    </p>
                  </div>
                </div>

                {/* Badges */}
                <div className="space-y-2 px-5 pb-4">
                  {/* Category */}
                  <span
                    className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold"
                    style={{ backgroundColor: cat.bg, color: cat.text }}
                  >
                    {cat.label}
                  </span>

                  {/* Themes */}
                  {child.themes.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {child.themes.map((t, i) => (
                        <span
                          key={i}
                          className="inline-flex items-center rounded-md px-2 py-0.5 text-[10px] font-semibold"
                          style={{
                            backgroundColor: 'var(--accent-glow)',
                            color: 'var(--accent)',
                            border: '1px solid var(--accent-glow)',
                          }}
                        >
                          {t.theme.nom}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions Footer (Superviseur/Superuser only) */}
                {canManage && (
                  <div
                    className="flex items-center justify-end gap-2 border-t px-4 py-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    style={{ borderColor: 'var(--border)' }}
                  >
                    <button
                      onClick={() => handleDelete(child.id)}
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
                      style={{ color: '#EF4444' }}
                      onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(239,68,68,0.1)'; }}
                      onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round"
                          d="M14.74 9l-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 01-2.244 2.077H8.084a2.25 2.25 0 01-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 00-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 013.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 00-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 00-7.5 0" />
                      </svg>
                      Supprimer
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-card flex flex-col items-center justify-center py-20">
          <span className="text-5xl">📭</span>
          <p className="mt-4 text-lg font-medium" style={{ color: 'var(--fg-secondary)' }}>
            Aucun enfant trouvé
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
            {search || catFilter
              ? "Essayez de modifier vos filtres de recherche"
              : "Commencez par ajouter un premier enfant"}
          </p>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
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
      )}
    </div>
  );
}
