// lib/timezone.ts
// Le camp se déroule au Bénin : fuseau Africa/Porto-Novo (WAT, UTC+1, pas d'heure d'été).
// Toutes les notions de "date du jour" doivent passer par ces helpers, jamais par `new Date()` brut,
// pour éviter tout décalage avec l'heure serveur (souvent UTC sur Vercel).

import { DateTime } from "luxon";

export const CAMP_TIMEZONE = process.env.TZ_CAMP || "Africa/Porto-Novo";

/**
 * Retourne la date du jour (sans heure) dans le fuseau du camp, au format "YYYY-MM-DD".
 */
export function todayInCampTZ(): string {
  return DateTime.now().setZone(CAMP_TIMEZONE).toFormat("yyyy-MM-dd");
}

/**
 * Convertit une date "YYYY-MM-DD" en objet Date UTC minuit, pour stockage en base (@db.Date).
 */
export function campDateStringToUTCDate(dateStr: string): Date {
  return DateTime.fromFormat(dateStr, "yyyy-MM-dd", { zone: CAMP_TIMEZONE })
    .toUTC()
    .startOf("day")
    .toJSDate();
}

/**
 * Formate une Date stockée en base pour affichage (ex: "11/07/2026").
 */
export function formatCampDate(date: Date): string {
  return DateTime.fromJSDate(date).setZone(CAMP_TIMEZONE).toFormat("dd/MM/yyyy");
}
