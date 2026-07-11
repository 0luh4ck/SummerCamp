// app/api/attendance/close-day/route.ts
// Clôture MANUELLE de la journée (remplace le cron automatique de 17h15).
// Déclenchée par un Superviseur ou le Superuser.
//
// Comportement :
// 1. Calcule la date du jour dans le fuseau Africa/Porto-Novo (ou utilise la date fournie).
// 2. Marque "ABSENT" tout enfant inscrit à une thématique du jour non encore renseigné.
// 3. Crée l'enregistrement DayClosure -> verrouille la journée (isLocked = true).
// L'opération est faite dans une transaction pour éviter les incohérences si une
// présence est en train d'être modifiée au même moment.

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { campDateStringToUTCDate, todayInCampTZ } from "@/lib/timezone";

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER", "SUPERVISEUR"])) {
    return NextResponse.json({ error: "Seuls Superviseur et Superuser peuvent clôturer la journée" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const dateStr: string = body.date || todayInCampTZ();
  const date = campDateStringToUTCDate(dateStr);

  const existingClosure = await prisma.dayClosure.findUnique({ where: { date } });
  if (existingClosure?.isLocked) {
    return NextResponse.json({ error: "Cette journée est déjà clôturée" }, { status: 409 });
  }

  const result = await prisma.$transaction(async (tx) => {
    // Tous les enfants inscrits à une thématique, pour la date donnée
    const childThemes = await tx.childTheme.findMany({
      include: { child: true },
    });

    let autoAbsences = 0;

    for (const ct of childThemes) {
      const existing = await tx.attendance.findUnique({
        where: { childId_themeId_date: { childId: ct.childId, themeId: ct.themeId, date } },
      });

      if (!existing) {
        await tx.attendance.create({
          data: {
            childId: ct.childId,
            themeId: ct.themeId,
            date,
            statut: "ABSENT",
            autoMarked: true,
            markedById: user!.id,
          },
        });
        autoAbsences++;
      }
    }

    const closure = await tx.dayClosure.upsert({
      where: { date },
      update: { isLocked: true, closedById: user!.id, closedAt: new Date(), reopenedAt: null, reopenedById: null },
      create: { date, closedById: user!.id, isLocked: true },
    });

    return { closure, autoAbsences };
  });

  await logAudit({
    userId: user!.id,
    action: "DAY_CLOSE",
    entityType: "DayClosure",
    entityId: result.closure.id,
    details: { date: dateStr, autoAbsences: result.autoAbsences },
  });

  return NextResponse.json({
    success: true,
    date: dateStr,
    autoAbsences: result.autoAbsences,
  });
}
