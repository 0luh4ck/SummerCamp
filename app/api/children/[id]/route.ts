// app/api/children/[id]/route.ts
// PATCH  -> modifier un enfant (Superviseur, Superuser)
// DELETE -> supprimer un enfant (Superviseur, Superuser)

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER", "SUPERVISEUR"])) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  const { nom, prenom, ecole, categorie, themeIds } = await req.json();

  const updated = await prisma.$transaction(async (tx) => {
    const child = await tx.child.update({
      where: { id: params.id },
      data: { nom, prenom, ecole, categorie },
    });

    if (Array.isArray(themeIds)) {
      await tx.childTheme.deleteMany({ where: { childId: params.id } });
      await tx.childTheme.createMany({
        data: themeIds.map((themeId: string) => ({ childId: params.id, themeId })),
      });
    }

    return child;
  });

  await logAudit({
    userId: user!.id,
    action: "CHILD_UPDATE",
    entityType: "Child",
    entityId: params.id,
    details: { nom, prenom, categorie, themeIds },
  });

  return NextResponse.json({ child: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER", "SUPERVISEUR"])) {
    return NextResponse.json({ error: "Non autorisé" }, { status: 403 });
  }

  await prisma.child.delete({ where: { id: params.id } });

  await logAudit({
    userId: user!.id,
    action: "CHILD_DELETE",
    entityType: "Child",
    entityId: params.id,
  });

  return NextResponse.json({ success: true });
}
