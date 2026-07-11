// app/api/attendance/reopen-day/route.ts
// Réouverture d'une journée clôturée, pour permettre une correction.
// Restreint au Superviseur et au Superuser ; l'action est tracée dans le journal d'audit.

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { campDateStringToUTCDate } from "@/lib/timezone";

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER", "SUPERVISEUR"])) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const { date: dateStr } = await req.json();
  if (!dateStr) return NextResponse.json({ error: "date requise" }, { status: 400 });

  const date = campDateStringToUTCDate(dateStr);

  const closure = await prisma.dayClosure.update({
    where: { date },
    data: { isLocked: false, reopenedById: user!.id, reopenedAt: new Date() },
  });

  await logAudit({
    userId: user!.id,
    action: "DAY_REOPEN",
    entityType: "DayClosure",
    entityId: closure.id,
    details: { date: dateStr },
  });

  return NextResponse.json({ success: true });
}
