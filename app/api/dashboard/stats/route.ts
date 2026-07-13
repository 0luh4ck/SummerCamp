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

  const [totalChildren, byCategorieRaw, themes, childThemesRaw, attendancesRaw] = await Promise.all([
    prisma.child.count(),
    prisma.child.groupBy({
      by: ["categorie"],
      _count: true,
    }),
    prisma.theme.findMany(),
    prisma.childTheme.findMany({
      include: { child: { select: { categorie: true } } }
    }),
    prisma.attendance.groupBy({
      by: ["themeId", "statut"],
      where: { date },
      _count: true,
    }),
    // On doit aussi récupérer les présences avec catégorie si possible, 
    // ou alors récupérer les présences non groupées car on a besoin de la catégorie de l'enfant.
  ]);

  // Comme groupBy sur des relations n'est pas possible de base, 
  // on récupère les présences du jour avec la catégorie de l'enfant
  const todayAttendances = await prisma.attendance.findMany({
    where: { date },
    select: {
      themeId: true,
      statut: true,
      child: { select: { categorie: true } }
    }
  });

  const byCategorie = byCategorieRaw.map((c) => ({ categorie: c.categorie, count: c._count }));
  const byCategoryAndTheme: any[] = [];

  for (const theme of themes) {
    for (const cat of theme.categories) {
      const inscrits = childThemesRaw.filter(ct => ct.themeId === theme.id && ct.child.categorie === cat).length;
      const presents = todayAttendances.filter(a => a.themeId === theme.id && a.statut === "PRESENT" && a.child.categorie === cat).length;
      const absents = todayAttendances.filter(a => a.themeId === theme.id && a.statut === "ABSENT" && a.child.categorie === cat).length;
      const excuses = todayAttendances.filter(a => a.themeId === theme.id && a.statut === "EXCUSE" && a.child.categorie === cat).length;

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
    byCategorie,
    byCategoryAndTheme,
  });
}
