"use client";
// app/(dashboard)/users/page.tsx
// Gestion des comptes premium — réservé au Superuser.

import { useEffect, useState } from "react";

type UserRow = {
  id: string;
  username: string;
  role: string;
  mustChangePassword: boolean;
  createdAt: string;
  createdBy: { username: string } | null;
};

const roleColors: Record<string, string> = {
  SUPERUSER: "badge-red",
  SUPERVISEUR: "badge-blue",
  SENSEI: "badge-green",
};

export default function UsersPage() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [username, setUsername] = useState("");
  const [temporaryPassword, setTemporaryPassword] = useState("");
  const [role, setRole] = useState("SENSEI");
  const [error, setError] = useState("");

  async function loadUsers() {
    const res = await fetch("/api/users");
    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
      return;
    }
    const data = await res.json();
    setUsers(data.users);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const res = await fetch("/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, temporaryPassword, role }),
    });

    if (!res.ok) {
      const data = await res.json();
      setError(data.error);
      return;
    }

    setUsername("");
    setTemporaryPassword("");
    loadUsers();
  }

  async function handleDelete(id: string) {
    if (!confirm("Supprimer ce compte ?")) return;
    const res = await fetch(`/api/users/${id}`, { method: "DELETE" });
    if (res.ok) loadUsers();
  }

  async function handleResetPassword(id: string) {
    const newPassword = prompt("Nouveau mot de passe temporaire (min 8 caractères) :");
    if (!newPassword) return;
    const res = await fetch(`/api/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ resetPassword: newPassword }),
    });
    if (res.ok) {
      alert("Mot de passe réinitialisé. L'utilisateur devra le changer à la prochaine connexion.");
      loadUsers();
    }
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Gestion des comptes</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>
          Réservé au Superuser — Création et gestion des accès
        </p>
      </div>

      {error && (
        <div className="rounded-xl p-3" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <p className="text-sm font-medium" style={{ color: '#EF4444' }}>{error}</p>
        </div>
      )}

      {/* Formulaire de création */}
      <form onSubmit={handleCreate} className="glass-card p-6">
        <h2 className="mb-4 text-lg font-semibold" style={{ color: 'var(--fg)' }}>Nouveau compte</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
          <div>
            <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Nom d'utilisateur</label>
            <input
              className="premium-input"
              placeholder="ex: jean.dupont"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Mot de passe temp.</label>
            <input
              type="text"
              className="premium-input"
              placeholder="Min. 8 caractères"
              value={temporaryPassword}
              onChange={(e) => setTemporaryPassword(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Rôle</label>
            <select value={role} onChange={(e) => setRole(e.target.value)} className="premium-select">
              <option value="SENSEI">Sensei</option>
              <option value="SUPERVISEUR">Superviseur</option>
              <option value="SUPERUSER">Superuser</option>
            </select>
          </div>
          <button type="submit" className="btn-primary w-full py-2.5">
            Créer le compte
          </button>
        </div>
      </form>

      {/* Table des utilisateurs */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="premium-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Rôle</th>
              <th>Créé par</th>
              <th>Doit changer le mdp</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <td className="font-medium" style={{ color: 'var(--fg)' }}>{u.username}</td>
                <td>
                  <span className={`badge ${roleColors[u.role] || "badge-blue"}`}>
                    {u.role}
                  </span>
                </td>
                <td style={{ color: 'var(--fg-secondary)' }}>{u.createdBy?.username ?? "—"}</td>
                <td>
                  {u.mustChangePassword ? (
                    <span className="badge badge-orange">Oui</span>
                  ) : (
                    <span className="badge badge-green">Non</span>
                  )}
                </td>
                <td className="text-right">
                  <div className="flex justify-end gap-2">
                    <button onClick={() => handleResetPassword(u.id)} className="btn-secondary px-3 py-1 text-xs">
                      Reset Mdp
                    </button>
                    <button onClick={() => handleDelete(u.id)} className="btn-danger px-3 py-1 text-xs">
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {users.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center" style={{ color: 'var(--fg-secondary)' }}>
                  Chargement des utilisateurs...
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
