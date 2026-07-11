// app/api/dashboard/stats/route.ts
// Statistiques temps réel pour la page d'accueil.

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";
import { campDateStringToUTCDate, todayInCampTZ } from "@/lib/timezone";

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
  const byTheme = await Promise.all(
    themes.map(async (theme) => {
      const inscrits = await prisma.childTheme.count({ where: { themeId: theme.id } });
      const presents = await prisma.attendance.count({ where: { themeId: theme.id, date, statut: "PRESENT" } });
      const absents = await prisma.attendance.count({ where: { themeId: theme.id, date, statut: "ABSENT" } });
      const excuses = await prisma.attendance.count({ where: { themeId: theme.id, date, statut: "EXCUSE" } });
      return { theme: theme.nom, inscrits, presents, absents, excuses };
    })
  );

  return NextResponse.json({
    date: dateStr,
    totalChildren,
    byCategorie: byCategorie.map((c) => ({ categorie: c.categorie, count: c._count })),
    byTheme,
  });
}
