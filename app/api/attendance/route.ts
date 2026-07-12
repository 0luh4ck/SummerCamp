// app/api/attendance/route.ts
// GET  -> liste des enfants + statut de présence pour une Catégorie + Thématique + Date données
// POST -> marquer la présence d'un enfant (upsert sur le triplet Enfant + Thématique + Date)
//         Refusé si la journée est déjà clôturée (voir DayClosure).

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { campDateStringToUTCDate, todayInCampTZ } from "@/lib/timezone";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!user) return NextResponse.json({ error: "Non authentifié" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const categorie = searchParams.get("categorie");
  const themeId = searchParams.get("themeId");
  const dateStr = searchParams.get("date") || todayInCampTZ();

  if (!categorie || !themeId) {
    return NextResponse.json({ error: "categorie et themeId requis" }, { status: 400 });
  }

  const date = campDateStringToUTCDate(dateStr);

  const children = await prisma.child.findMany({
    where: {
      categorie: categorie as any,
      themes: { some: { themeId } },
    },
    include: {
      attendance: { where: { themeId, date } },
    },
    orderBy: [{ nom: "asc" }, { prenom: "asc" }],
  });

  const closure = await prisma.dayClosure.findUnique({ where: { date } });

  return NextResponse.json({
    date: dateStr,
    isLocked: closure?.isLocked ?? false,
    children: children.map((c) => ({
      id: c.id,
      nom: c.nom,
      prenom: c.prenom,
      statut: c.attendance[0]?.statut ?? null,
      motif: c.attendance[0]?.motif ?? null,
    })),
  });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER", "SUPERVISEUR", "SENSEI"])) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const { childId, themeId, date: dateStr, statut, motif } = await req.json();

  if (!childId || !themeId || !dateStr || !statut) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }
  if (statut === "EXCUSE" && !motif) {
    return NextResponse.json({ error: "Le motif est obligatoire pour un statut Excusé" }, { status: 400 });
  }

  const date = campDateStringToUTCDate(dateStr);

  const closure = await prisma.dayClosure.findUnique({ where: { date } });
  if (closure?.isLocked) {
    return NextResponse.json(
      { error: "La journée est clôturée : modification impossible" },
      { status: 423 }
    );
  }

  const attendance = await prisma.attendance.upsert({
    where: { childId_themeId_date: { childId, themeId, date } },
    update: { statut, motif: statut === "EXCUSE" ? motif : null, markedById: user!.id },
    create: { childId, themeId, date, statut, motif: statut === "EXCUSE" ? motif : null, markedById: user!.id },
  });

  await logAudit({
    userId: user!.id,
    action: "ATTENDANCE_MARK",
    entityType: "Attendance",
    entityId: attendance.id,
    details: { childId, themeId, date: dateStr, statut, motif },
  });

  return NextResponse.json({ attendance });
}

export async function DELETE(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER", "SUPERVISEUR", "SENSEI"])) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const { childId, themeId, date: dateStr } = await req.json();

  if (!childId || !themeId || !dateStr) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }

  const date = campDateStringToUTCDate(dateStr);

  const closure = await prisma.dayClosure.findUnique({ where: { date } });
  if (closure?.isLocked) {
    return NextResponse.json(
      { error: "La journée est clôturée : modification impossible" },
      { status: 423 }
    );
  }

  try {
    await prisma.attendance.delete({
      where: { childId_themeId_date: { childId, themeId, date } },
    });

    await logAudit({
      userId: user!.id,
      action: "ATTENDANCE_UNMARK",
      entityType: "Attendance",
      entityId: undefined,
      details: { childId, themeId, date: dateStr },
    });
  } catch (error) {
    // Il est possible que l'enregistrement n'existe pas, on ignore l'erreur
  }

  return NextResponse.json({ success: true });
}
