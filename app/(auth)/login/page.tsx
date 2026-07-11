"use client";
// app/(auth)/login/page.tsx
// Page de connexion premium (centrée, glassmorphism).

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
    <main className="flex min-h-screen items-center justify-center p-4 relative overflow-hidden" 
          style={{ background: 'var(--bg-secondary)' }}>
      {/* Background decorations */}
      <div className="absolute -top-40 -right-40 h-96 w-96 rounded-full bg-blue-500/10 blur-3xl"></div>
      <div className="absolute -bottom-40 -left-40 h-96 w-96 rounded-full bg-indigo-500/10 blur-3xl"></div>

      <div className="w-full max-w-md animate-slide-up relative z-10">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl mb-4 shadow-lg shadow-blue-500/20"
               style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}>
            <span className="text-3xl font-bold text-white">S</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--fg)' }}>SummerCamp</h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--fg-secondary)' }}>
            Connectez-vous pour accéder au système
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Rôle</label>
            <select
              className="premium-select"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="SENSEI">Sensei</option>
              <option value="SUPERVISEUR">Superviseur</option>
              <option value="SUPERUSER">Superuser</option>
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Nom d'utilisateur</label>
            <input
              className="premium-input"
              placeholder="votre.identifiant"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>Mot de passe</label>
            <input
              type="password"
              className="premium-input"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && (
            <div className="rounded-lg p-3 text-sm font-medium text-center" 
                 style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#EF4444' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-3 mt-2"
          >
            {loading ? "Connexion en cours..." : "Se connecter"}
          </button>
        </form>
      </div>
    </main>
  );
}
