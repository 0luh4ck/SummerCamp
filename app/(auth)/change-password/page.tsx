"use client";
// app/(auth)/change-password/page.tsx
// Page de changement de mot de passe obligatoire (premium design).

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (newPassword.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }

    setError("");
    setLoading(true);
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword }),
    });
    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erreur serveur");
      return;
    }

    // Le backend a mis à jour le cookie de session via l'API route.
    router.push("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4 relative overflow-hidden"
          style={{ background: 'var(--bg-secondary)' }}>
      {/* Background decorations */}
      <div className="absolute -top-40 -left-40 h-96 w-96 rounded-full bg-orange-500/10 blur-3xl"></div>
      <div className="absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-red-500/10 blur-3xl"></div>

      <div className="w-full max-w-md animate-slide-up relative z-10">
        <div className="mb-8 text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl mb-4 shadow-lg shadow-orange-500/20"
               style={{ background: 'linear-gradient(135deg, #F97316, #EA580C)' }}>
            <span className="text-3xl font-bold text-white">🔒</span>
          </div>
          <h1 className="text-2xl font-bold" style={{ color: 'var(--fg)' }}>Sécurité requise</h1>
          <p className="mt-2 text-sm" style={{ color: 'var(--fg-secondary)' }}>
            Vous devez changer votre mot de passe temporaire pour continuer.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="glass-card p-8 space-y-5">
          <div>
            <label className="mb-1.5 block text-sm font-medium" style={{ color: 'var(--fg)' }}>
              Nouveau mot de passe
            </label>
            <input
              type="password"
              className="premium-input"
              placeholder="Min. 8 caractères"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              minLength={8}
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
            className="btn-primary w-full py-3"
            style={{ background: 'linear-gradient(135deg, #F97316 0%, #EA580C 100%)', boxShadow: '0 4px 12px rgba(249, 115, 22, 0.3)' }}
          >
            {loading ? "Mise à jour..." : "Mettre à jour le mot de passe"}
          </button>
        </form>
      </div>
    </main>
  );
}
