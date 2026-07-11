"use client";
// app/(dashboard)/audit/page.tsx
// Écran de consultation du journal d'audit — réservé au Superuser (contrôle serveur dans l'API,
// la page reste accessible dans la nav mais l'appel API renverra 403 pour les autres rôles).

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
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Journal d'audit</h1>
      <p className="text-sm opacity-70">Réservé au Superuser.</p>

      {error && <p className="rounded-md bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}

      <select
        value={action}
        onChange={(e) => {
          setPage(1);
          setAction(e.target.value);
        }}
        className="rounded-md border px-3 py-2 bg-transparent"
      >
        {ACTIONS.map((a) => (
          <option key={a} value={a}>{a || "Toutes les actions"}</option>
        ))}
      </select>

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">Date</th>
            <th>Utilisateur</th>
            <th>Action</th>
            <th>Entité</th>
            <th>Détails</th>
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log.id} className="border-b align-top">
              <td className="py-2 whitespace-nowrap">{new Date(log.createdAt).toLocaleString("fr-FR")}</td>
              <td>{log.user.username} <span className="opacity-50">({log.user.role})</span></td>
              <td>{log.action}</td>
              <td>{log.entityType}{log.entityId ? ` #${log.entityId.slice(0, 8)}` : ""}</td>
              <td className="max-w-xs truncate opacity-70">
                {log.details ? JSON.stringify(log.details) : "—"}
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
