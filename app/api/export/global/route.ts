// app/api/export/global/route.ts
// Export CSV "Bilan Global" — RÉSERVÉ AU SUPERUSER.
// Une ligne par enfant, colonnes dynamiques : une colonne "Présence <Thématique>" par thématique.

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasRole } from "@/lib/auth";
import { toCSV, csvResponse } from "@/lib/csv";
import { campDateStringToUTCDate, todayInCampTZ } from "@/lib/timezone";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER"])) {
    return NextResponse.json({ error: "Réservé au Superuser" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const dateStr = searchParams.get("date") || todayInCampTZ();
  const date = campDateStringToUTCDate(dateStr);

  const allThemes = await prisma.theme.findMany({ orderBy: { nom: "asc" } });

  const children = await prisma.child.findMany({
    include: {
      themes: { include: { theme: true } },
      attendance: { where: { date } },
    },
    orderBy: [{ nom: "asc" }, { prenom: "asc" }],
  });

  const headers = [
    "Nom",
    "Prenom",
    "Categorie",
    "Thematiques inscrites",
    ...allThemes.map((t) => `Presence ${t.nom}`),
  ];

  const rows = children.map((child) => {
    const themeNames = child.themes.map((ct) => ct.theme.nom).join(", ");

    const presenceCols = allThemes.map((theme) => {
      const isRegistered = child.themes.some((ct) => ct.themeId === theme.id);
      if (!isRegistered) return "-"; // enfant non inscrit à cette thématique
      const att = child.attendance.find((a) => a.themeId === theme.id);
      return att?.statut ?? "Non renseigné";
    });

    return [child.nom, child.prenom, child.categorie, themeNames, ...presenceCols];
  });

  const csv = toCSV(headers, rows);
  return csvResponse(`bilan_global_${dateStr}.csv`, csv);
}
