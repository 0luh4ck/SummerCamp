// app/api/themes/route.ts
// Liste des thématiques, filtrable par catégorie — alimente les <select> dynamiques
// (inscription, présence, exports) au lieu du champ texte "ID Thématique (démo)".

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const categorie = searchParams.get("categorie");

  const themes = await prisma.theme.findMany({
    where: categorie ? { categories: { has: categorie as any } } : undefined,
    orderBy: { nom: "asc" },
  });

  return NextResponse.json({ themes });
}
