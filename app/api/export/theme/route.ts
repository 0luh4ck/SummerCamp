// app/api/export/theme/route.ts
// Export CSV "Par Thématique" — accessible aux Superviseurs et au Superuser.
// Colonnes : Nom | Prénom | Catégorie | Statut | Motif (si excusé)

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasRole } from "@/lib/auth";
import { toCSV, csvResponse } from "@/lib/csv";
import { campDateStringToUTCDate, todayInCampTZ } from "@/lib/timezone";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER", "SUPERVISEUR"])) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const themeId = searchParams.get("themeId");
  const dateStr = searchParams.get("date") || todayInCampTZ();
  if (!themeId) return NextResponse.json({ error: "themeId requis" }, { status: 400 });

  const date = campDateStringToUTCDate(dateStr);

  const theme = await prisma.theme.findUnique({ where: { id: themeId } });
  const attendance = await prisma.attendance.findMany({
    where: { themeId, date },
    include: { child: true },
    orderBy: [{ child: { nom: "asc" } }, { child: { prenom: "asc" } }],
  });

  const rows = attendance.map((a) => [
    a.child.nom,
    a.child.prenom,
    a.child.categorie,
    a.statut,
    a.motif || "",
  ]);

  const csv = toCSV(["Nom", "Prenom", "Categorie", "Statut", "Motif"], rows);

  const filename = `presence_${theme?.nom ?? themeId}_${dateStr}.csv`.replace(/\s+/g, "_");
  return csvResponse(filename, csv);
}
