"use client";
// app/(dashboard)/users/page.tsx
// Gestion des comptes — réservé au Superuser.
// Création de Superviseurs/Senseis, changement de rôle, réinitialisation de mot de passe, suppression.

import { useEffect, useState } from "react";

type UserRow = {
  id: string;
  username: string;
  role: string;
  mustChangePassword: boolean;
  createdAt: string;
  createdBy: { username: string } | null;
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
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Gestion des comptes</h1>
      <p className="text-sm opacity-70">Réservé au Superuser.</p>

      {error && <p className="rounded-md bg-red-500/10 p-3 text-sm text-red-500">{error}</p>}

      <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-3 rounded-xl border p-4">
        <div>
          <label className="mb-1 block text-sm">Nom d'utilisateur</label>
          <input
            className="rounded-md border px-3 py-2 bg-transparent"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Mot de passe temporaire</label>
          <input
            type="text"
            className="rounded-md border px-3 py-2 bg-transparent"
            value={temporaryPassword}
            onChange={(e) => setTemporaryPassword(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="mb-1 block text-sm">Rôle</label>
          <select value={role} onChange={(e) => setRole(e.target.value)} className="rounded-md border px-3 py-2 bg-transparent">
            <option value="SENSEI">Sensei</option>
            <option value="SUPERVISEUR">Superviseur</option>
            <option value="SUPERUSER">Superuser</option>
          </select>
        </div>
        <button type="submit" className="rounded-md bg-brand-blue px-4 py-2 text-white">
          Créer le compte
        </button>
      </form>

      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b text-left">
            <th className="py-2">Username</th>
            <th>Rôle</th>
            <th>Créé par</th>
            <th>Doit changer le mdp</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((u) => (
            <tr key={u.id} className="border-b">
              <td className="py-2">{u.username}</td>
              <td>{u.role}</td>
              <td>{u.createdBy?.username ?? "—"}</td>
              <td>{u.mustChangePassword ? "Oui" : "Non"}</td>
              <td className="flex gap-2 py-1">
                <button onClick={() => handleResetPassword(u.id)} className="rounded border px-2 py-1">
                  Réinitialiser mdp
                </button>
                <button onClick={() => handleDelete(u.id)} className="rounded border px-2 py-1 text-red-500">
                  Supprimer
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
