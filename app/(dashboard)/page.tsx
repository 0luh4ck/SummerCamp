// app/(dashboard)/page.tsx
// Tableau de bord principal premium avec KPIs et statistiques détaillées.

import { getServerSessionUser } from "@/lib/auth";
import { redirect } from "next/navigation";
import { headers } from "next/headers";

const categorieColors: Record<string, { bg: string; text: string }> = {
  JUNIORS: { bg: "rgba(37, 99, 235, 0.1)", text: "#2563EB" },
  KIDS1: { bg: "rgba(16, 185, 129, 0.1)", text: "#10B981" },
  KIDS2: { bg: "rgba(249, 115, 22, 0.1)", text: "#F97316" },
};

export default async function DashboardPage() {
  const user = await getServerSessionUser();
  if (!user) redirect("/login");

  const host = headers().get("host");
  const protocol = process.env.NODE_ENV === "development" ? "http" : "https";

  let stats: any = null;
  let error: string | null = null;

  try {
    const res = await fetch(`${protocol}://${host}/api/dashboard/stats`, {
      cache: "no-store",
    });
    if (!res.ok) throw new Error("Erreur lors de la récupération des stats");
    stats = await res.json();
  } catch (e: any) {
    error = e.message;
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Vue d'ensemble</h1>
        <p className="mt-1 text-sm font-medium text-blue-500">
          Bonjour, {user.username} 👋
        </p>
      </div>

      {error ? (
        <div className="rounded-xl p-4" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <p className="text-sm font-medium" style={{ color: '#EF4444' }}>{error}</p>
        </div>
      ) : !stats ? (
        <div className="flex h-32 items-center justify-center">
          <span className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500 border-t-transparent"></span>
        </div>
      ) : (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="kpi-card group">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium" style={{ color: 'var(--fg-secondary)' }}>Total Inscrits</p>
                  <p className="mt-2 text-3xl font-bold" style={{ color: 'var(--fg)' }}>{stats.totalChildren}</p>
                </div>
                <div className="flex h-12 w-12 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
                     style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}>
                  <span className="text-xl">👦</span>
                </div>
              </div>
            </div>

            {stats.byCategorie.map((cat: any) => {
              const colors = categorieColors[cat.categorie] || { bg: "var(--accent-glow)", text: "var(--accent)" };
              return (
                <div key={cat.categorie} className="kpi-card group">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium" style={{ color: 'var(--fg-secondary)' }}>
                        {cat.categorie}
                      </p>
                      <p className="mt-2 text-3xl font-bold" style={{ color: 'var(--fg)' }}>{cat.count}</p>
                    </div>
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl transition-transform group-hover:scale-110"
                         style={{ backgroundColor: colors.bg, color: colors.text }}>
                      <span className="text-xl">
                        {cat.categorie === "JUNIORS" ? "🎓" : cat.categorie === "KIDS1" ? "🧒" : "👶"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Detailed Stats */}
          <div className="glass-card mt-8 overflow-hidden">
            <div className="border-b px-6 py-4" style={{ borderColor: 'var(--border)' }}>
              <h2 className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>Présences par thématique</h2>
              <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
                Pour le {stats.date}
              </p>
            </div>
            
            <div className="overflow-x-auto">
              <table className="premium-table">
                <thead>
                  <tr>
                    <th>Catégorie</th>
                    <th>Thématique</th>
                    <th className="text-center">Inscrits</th>
                    <th className="text-center">Présents</th>
                    <th className="text-center">Absents</th>
                    <th className="text-center">Excusés</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.byCategoryAndTheme.map((row: any, i: number) => {
                    const colors = categorieColors[row.categorie] || { bg: "var(--accent-glow)", text: "var(--accent)" };
                    return (
                      <tr key={i}>
                        <td className="whitespace-nowrap">
                          <span
                            className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold"
                            style={{ backgroundColor: colors.bg, color: colors.text }}
                          >
                            {row.categorie}
                          </span>
                        </td>
                        <td className="font-medium whitespace-nowrap" style={{ color: 'var(--fg)' }}>{row.theme}</td>
                        <td className="text-center font-bold" style={{ color: 'var(--fg)' }}>{row.inscrits}</td>
                        <td className="text-center font-semibold" style={{ color: '#16A34A' }}>{row.presents}</td>
                        <td className="text-center font-semibold" style={{ color: '#EF4444' }}>{row.absents}</td>
                        <td className="text-center font-semibold" style={{ color: '#F97316' }}>{row.excuses}</td>
                      </tr>
                    );
                  })}
                  {stats.byCategoryAndTheme.length === 0 && (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm" style={{ color: 'var(--fg-secondary)' }}>
                        Aucune donnée pour aujourd'hui
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
