// app/api/children/check-duplicate/route.ts
// Étape 1 de l'anti-doublon : vérification SANS blocage.
// Retourne les enfants similaires (mêmes Nom + Prénom + Catégorie + ensemble de Thématiques)
// pour que le frontend affiche un avertissement avec confirmation.

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { normalizeThemeSet, sameThemeSet } from "@/lib/duplicate-check";

export async function POST(req: NextRequest) {
  const { nom, prenom, categorie, themeIds } = await req.json();

  if (!nom || !prenom || !categorie || !Array.isArray(themeIds)) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }

  const normalizedThemes = normalizeThemeSet(themeIds);

  const candidates = await prisma.child.findMany({
    where: {
      nom: { equals: nom, mode: "insensitive" },
      prenom: { equals: prenom, mode: "insensitive" },
      categorie,
    },
    include: { themes: true },
  });

  const matches = candidates.filter((child) => {
    const childThemeIds = child.themes.map((t) => t.themeId);
    return sameThemeSet(normalizeThemeSet(childThemeIds), normalizedThemes);
  });

  return NextResponse.json({
    hasDuplicate: matches.length > 0,
    matches: matches.map((m) => ({
      id: m.id,
      nom: m.nom,
      prenom: m.prenom,
      ecole: m.ecole,
      categorie: m.categorie,
    })),
  });
}
