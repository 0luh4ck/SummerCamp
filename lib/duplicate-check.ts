// lib/duplicate-check.ts
// Normalisation pour la vérification anti-doublon (avertissement, pas de blocage).

/**
 * Normalise une liste d'identifiants de thématiques en un ensemble trié,
 * pour que [Robotique, CN] et [CN, Robotique] soient traités comme identiques.
 */
export function normalizeThemeSet(themeIds: string[]): string[] {
  return [...new Set(themeIds)].sort();
}

export function normalizeText(value: string): string {
  return value.trim().toLowerCase();
}

/**
 * Compare deux ensembles de thématiques déjà normalisés.
 */
export function sameThemeSet(a: string[], b: string[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((id, i) => id === b[i]);
}
