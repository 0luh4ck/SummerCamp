"use client";
// app/(dashboard)/close-day/page.tsx
// Clôture MANUELLE de la journée (remplace le cron 17h15).
// Accessible aux Superviseurs et au Superuser.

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
    <div className="max-w-md space-y-4">
      <h1 className="text-2xl font-semibold">Clôture de la journée — {today}</h1>
      <p className="text-sm opacity-70">
        En clôturant, tout enfant non marqué (Présent / Absent / Excusé) pour une thématique
        du jour sera automatiquement passé en <strong>Absent</strong>. Les modifications de
        présence seront ensuite bloquées jusqu'à réouverture.
      </p>

      <div className="flex gap-3">
        <button onClick={handleClose} disabled={loading} className="rounded-md bg-brand-blue px-4 py-2 text-white">
          {loading ? "Clôture en cours..." : "Clôturer la journée"}
        </button>
        <button onClick={handleReopen} className="rounded-md border px-4 py-2">
          Rouvrir la journée
        </button>
      </div>

      {error && <p className="text-sm text-red-500">{error}</p>}
      {result && (
        <p className="rounded-md bg-green-500/10 p-3 text-sm text-green-600">
          ✅ Journée clôturée. {result.autoAbsences} enfant(s) passé(s) automatiquement en Absent.
        </p>
      )}
    </div>
  );
}
