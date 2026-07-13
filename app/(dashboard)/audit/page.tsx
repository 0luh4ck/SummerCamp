"use client";
// app/(dashboard)/audit/page.tsx
// Écran de consultation du journal d'audit premium.

import { useEffect, useState } from "react";

type LogEntry = {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  details: Record<string, unknown> | null;
  createdAt: string;
  user: { username: string; role: string };
};

const ACTIONS = [
  "", "CHILD_CREATE", "CHILD_UPDATE", "CHILD_DELETE",
  "ATTENDANCE_MARK", "DAY_CLOSE", "DAY_REOPEN",
  "PASSWORD_CHANGE", "USER_CREATE", "USER_UPDATE", "USER_DELETE",
];

const actionColors: Record<string, string> = {
  CHILD_CREATE: "badge-green",
  CHILD_DELETE: "badge-red",
  DAY_CLOSE: "badge-orange",
  DAY_REOPEN: "badge-orange",
  ATTENDANCE_MARK: "badge-blue",
};

export default function AuditPage() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [action, setAction] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams({ page: String(page), pageSize: "25" });
    if (action) params.set("action", action);

    fetch(`/api/audit?${params}`)
      .then(async (r) => {
        if (!r.ok) {
          const data = await r.json();
          throw new Error(data.error);
        }
        return r.json();
      })
      .then((data) => {
        setLogs(data.logs);
        setTotalPages(data.pagination.totalPages);
      })
      .catch((e) => setError(e.message));
  }, [page, action]);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Journal d'audit</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
          Réservé au Superuser — Traçabilité des actions
        </p>
      </div>

      {error && (
        <div className="rounded-xl p-3" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <p className="text-sm font-medium" style={{ color: '#EF4444' }}>{error}</p>
        </div>
      )}

      {/* Filtre */}
      <div className="max-w-xs">
        <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--fg-secondary)' }}>
          Filtrer par action
        </label>
        <select
          value={action}
          onChange={(e) => {
            setPage(1);
            setAction(e.target.value);
          }}
          className="premium-select"
        >
          {ACTIONS.map((a) => (
            <option key={a} value={a}>{a || "Toutes les actions"}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="premium-table min-w-full">
            <thead>
              <tr>
                <th>Date</th>
                <th>Utilisateur</th>
                <th>Action</th>
                <th>Entité</th>
                <th>Détails</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="align-top">
                  <td className="py-3 whitespace-nowrap" style={{ color: 'var(--fg)' }}>
                    {new Date(log.createdAt).toLocaleString("fr-FR")}
                  </td>
                  <td className="py-3 whitespace-nowrap">
                    <span className="font-medium" style={{ color: 'var(--fg)' }}>{log.user.username}</span>
                    <br />
                    <span className="text-xs" style={{ color: 'var(--fg-secondary)' }}>{log.user.role}</span>
                  </td>
                  <td className="py-3 whitespace-nowrap">
                    <span className={`badge ${actionColors[log.action] || "badge-blue"}`}>
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 whitespace-nowrap" style={{ color: 'var(--fg-secondary)' }}>
                    <span className="font-medium" style={{ color: 'var(--fg)' }}>{log.entityType}</span>
                    {log.entityId && (
                      <span className="ml-1 text-xs opacity-70">#{log.entityId.slice(0, 8)}</span>
                    )}
                  </td>
                  <td className="py-3 max-w-xs sm:max-w-md lg:max-w-lg xl:max-w-xl">
                    {log.details ? (
                      <div className="rounded-lg p-2 text-xs font-mono overflow-x-auto" 
                           style={{ backgroundColor: 'rgba(0,0,0,0.03)', border: '1px solid var(--border)' }}>
                        <pre className="whitespace-pre-wrap">{JSON.stringify(log.details, null, 2)}</pre>
                      </div>
                    ) : (
                      <span style={{ color: 'var(--fg-secondary)' }}>—</span>
                    )}
                  </td>
                </tr>
              ))}
              {logs.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-12 text-center" style={{ color: 'var(--fg-secondary)' }}>
                    <span className="text-3xl">📭</span>
                    <p className="mt-2">Aucun log trouvé</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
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
