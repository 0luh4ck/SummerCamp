"use client";
// app/(dashboard)/close-day/page.tsx
// Clôture MANUELLE de la journée — design premium.

import { useState } from "react";

export default function CloseDayPage() {
  const [result, setResult] = useState<{ autoAbsences: number } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const today = new Date().toISOString().slice(0, 10);

  async function handleClose() {
    if (!confirm("Confirmer la clôture de la journée ? Cette action verrouillera les présences.")) return;

    setLoading(true);
    setError("");
    const res = await fetch("/api/attendance/close-day", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: today }),
    });
    setLoading(false);

    if (!res.ok) {
      const data = await res.json();
      setError(data.error || "Erreur");
      return;
    }

    setResult(await res.json());
  }

  async function handleReopen() {
    if (!confirm("Rouvrir la journée pour permettre une correction ?")) return;

    const res = await fetch("/api/attendance/reopen-day", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ date: today }),
    });

    if (res.ok) {
      setResult(null);
      alert("Journée rouverte.");
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold" style={{ color: 'var(--fg)' }}>Clôture de la journée</h1>
        <p className="mt-1 text-sm" style={{ color: 'var(--fg-secondary)' }}>{today}</p>
      </div>

      {/* Info card */}
      <div className="glass-card p-6 space-y-4">
        <div className="flex items-start gap-4">
          <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-xl"
               style={{ backgroundColor: 'var(--accent-glow)' }}>
            <span className="text-2xl">🔒</span>
          </div>
          <div>
            <h2 className="text-lg font-semibold" style={{ color: 'var(--fg)' }}>Que se passe-t-il ?</h2>
            <p className="mt-1 text-sm leading-relaxed" style={{ color: 'var(--fg-secondary)' }}>
              En clôturant, tout enfant non marqué (Présent / Absent / Excusé) pour une thématique
              du jour sera automatiquement passé en <strong style={{ color: 'var(--fg)' }}>Absent</strong>.
              Les modifications de présence seront ensuite bloquées jusqu'à réouverture.
            </p>
          </div>
        </div>

        <div className="flex gap-3 pt-2">
          <button onClick={handleClose} disabled={loading} className="btn-primary">
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></span>
                Clôture en cours...
              </>
            ) : (
              <>🔒 Clôturer la journée</>
            )}
          </button>
          <button onClick={handleReopen} className="btn-secondary">
            🔓 Rouvrir la journée
          </button>
        </div>
      </div>

      {/* Feedback */}
      {error && (
        <div className="rounded-xl p-4" style={{ backgroundColor: 'rgba(239, 68, 68, 0.08)', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
          <p className="text-sm font-medium" style={{ color: '#EF4444' }}>{error}</p>
        </div>
      )}
      {result && (
        <div className="rounded-xl p-4 animate-fade-in"
             style={{ backgroundColor: 'rgba(34, 197, 94, 0.08)', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
          <div className="flex items-center gap-3">
            <span className="text-xl">✅</span>
            <p className="text-sm font-medium" style={{ color: '#16A34A' }}>
              Journée clôturée. {result.autoAbsences} enfant(s) passé(s) automatiquement en Absent.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
