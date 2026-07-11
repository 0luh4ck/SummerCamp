"use client";
// app/(auth)/change-password/page.tsx
// Changement de mot de passe obligatoire à la première connexion.

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ChangePasswordPage() {
  const router = useRouter();
  const [newPassword, setNewPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (newPassword !== confirm) {
      setError("Les mots de passe ne correspondent pas");
      return;
    }
    if (newPassword.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères");
      return;
    }

    setLoading(true);
    const res = await fetch("/api/auth/change-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ newPassword }),
    });
    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erreur");
      return;
    }

    router.push("/");
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl border p-6">
        <h1 className="text-xl font-semibold text-brand-blue">Changer le mot de passe</h1>
        <p className="text-sm opacity-70">
          Ce changement est obligatoire avant de pouvoir continuer.
        </p>

        <div>
          <label className="mb-1 block text-sm">Nouveau mot de passe</label>
          <input
            type="password"
            className="w-full rounded-md border px-3 py-2 bg-transparent"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-sm">Confirmer le mot de passe</label>
          <input
            type="password"
            className="w-full rounded-md border px-3 py-2 bg-transparent"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
          />
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-md bg-brand-blue py-2 text-white hover:bg-brand-blue-light"
        >
          {loading ? "Enregistrement..." : "Valider"}
        </button>
      </form>
    </main>
  );
}
