// app/api/children/route.ts
// GET  -> liste paginée + recherche (nom, prénom, école)
// POST -> création d'un enfant (jamais bloquée par l'anti-doublon, seulement avertie côté frontend)

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
  const pageSize = Math.min(100, parseInt(searchParams.get("pageSize") || "25", 10));
  const search = searchParams.get("search")?.trim();
  const categorie = searchParams.get("categorie")?.trim();

  const conditions: any[] = [];

  if (search) {
    conditions.push({
      OR: [
        { nom: { contains: search, mode: "insensitive" as const } },
        { prenom: { contains: search, mode: "insensitive" as const } },
        { ecole: { contains: search, mode: "insensitive" as const } },
      ],
    });
  }

  if (categorie) {
    conditions.push({ categorie });
  }

  const where = conditions.length > 0 ? { AND: conditions } : {};

  const [children, total] = await Promise.all([
    prisma.child.findMany({
      where,
      include: { themes: { include: { theme: true } } },
      orderBy: [{ nom: "asc" }, { prenom: "asc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.child.count({ where }),
  ]);

  return NextResponse.json({
    children,
    pagination: { page, pageSize, total, totalPages: Math.ceil(total / pageSize) },
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  // Tous les rôles peuvent ajouter un enfant (Sensei, Superviseur, Superuser)
  if (!hasRole(user, ["SUPERUSER", "SUPERVISEUR", "SENSEI"])) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const { nom, prenom, ecole, categorie, sexe, themeIds, confirmedDuplicate } = await req.json();

  if (!nom || !prenom || !ecole || !categorie || !Array.isArray(themeIds) || themeIds.length === 0) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }

  const child = await prisma.child.create({
    data: {
      nom,
      prenom,
      ecole,
      categorie,
      sexe: sexe || "GARCON",
      themes: { create: themeIds.map((themeId: string) => ({ themeId })) },
    },
    include: { themes: { include: { theme: true } } },
  });

  await logAudit({
    userId: user!.id,
    action: "CHILD_CREATE",
    entityType: "Child",
    entityId: child.id,
    details: { nom, prenom, categorie, themeIds, confirmedDuplicate: !!confirmedDuplicate },
  });

  return NextResponse.json({ child }, { status: 201 });
}
