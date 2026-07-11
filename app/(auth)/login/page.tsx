"use client";
// app/(auth)/login/page.tsx
// Page de connexion : sélection du rôle + identifiants.
// Le triplet (username + password + rôle) doit correspondre exactement en base.

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState("SENSEI");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password, role }),
    });

    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erreur de connexion");
      return;
    }

    const data = await res.json();
    router.push(data.mustChangePassword ? "/change-password" : "/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm space-y-4 rounded-xl border border-brand-blue/20 p-6 shadow-sm"
      >
        <h1 className="text-xl font-semibold text-brand-blue">SummerCamp — Connexion</h1>

        <div>
          <label className="mb-1 block text-sm">Rôle</label>
          <select
            className="w-full rounded-md border px-3 py-2 bg-transparent"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          >
            <option value="SENSEI">Sensei</option>
            <option value="SUPERVISEUR">Superviseur</option>
            <option value="SUPERUSER">Superuser</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-sm">Nom d'utilisateur</label>
          <input
            className="w-full rounded-md border px-3 py-2 bg-transparent"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm">Mot de passe</label>
          <input
            type="password"
            className="w-full rounded-md border px-3 py-2 bg-transparent"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-brand-blue py-2 text-white hover:bg-brand-blue-light"
        >
          {loading ? "Connexion..." : "Se connecter"}
        </button>
      </form>
    </main>
  );
}
