// app/api/dashboard/stats/route.ts
// Statistiques temps réel pour la page d'accueil.

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { campDateStringToUTCDate, todayInCampTZ } from "@/lib/timezone";

export const dynamic = 'force-dynamic';
export const revalidate = 0;

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const dateStr = todayInCampTZ();
  const date = campDateStringToUTCDate(dateStr);

  const totalChildren = await prisma.child.count();

  const byCategorie = await prisma.child.groupBy({
    by: ["categorie"],
    _count: true,
  });

  const themes = await prisma.theme.findMany();
  const byCategoryAndTheme: any[] = [];

  for (const theme of themes) {
    for (const cat of theme.categories) {
      const inscrits = await prisma.childTheme.count({
        where: { themeId: theme.id, child: { categorie: cat } },
      });
      // Ne pas ajouter si personne n'est inscrit dans cette catégorie/thème ?
      // On va tout ajouter, c'est plus clair.
      const presents = await prisma.attendance.count({
        where: { themeId: theme.id, date, statut: "PRESENT", child: { categorie: cat } },
      });
      const absents = await prisma.attendance.count({
        where: { themeId: theme.id, date, statut: "ABSENT", child: { categorie: cat } },
      });
      const excuses = await prisma.attendance.count({
        where: { themeId: theme.id, date, statut: "EXCUSE", child: { categorie: cat } },
      });

      byCategoryAndTheme.push({
        categorie: cat,
        theme: theme.nom,
        inscrits,
        presents,
        absents,
        excuses,
      });
    }
  }

  // Trier par catégorie puis par thème
  byCategoryAndTheme.sort((a, b) => a.categorie.localeCompare(b.categorie) || a.theme.localeCompare(b.theme));

  return NextResponse.json({
    date: dateStr,
    totalChildren,
    byCategorie: byCategorie.map((c) => ({ categorie: c.categorie, count: c._count })),
    byCategoryAndTheme,
  });
}
