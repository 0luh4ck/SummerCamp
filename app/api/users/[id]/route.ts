// app/api/users/[id]/route.ts
// PATCH  -> Superuser : changer le rôle d'un compte, ou réinitialiser son mot de passe
//           (force à nouveau mustChangePassword = true)
// DELETE -> Superuser : supprimer un compte (Superviseur ou Sensei)

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER"])) {
    return NextResponse.json({ error: "Réservé au Superuser" }, { status: 403 });
  }

  const { role, resetPassword } = await req.json();

  const data: Record<string, unknown> = {};
  if (role) data.role = role;
  if (resetPassword) {
    if (resetPassword.length < 8) {
      return NextResponse.json({ error: "Mot de passe trop court (min 8 caractères)" }, { status: 400 });
    }
    data.passwordHash = await bcrypt.hash(resetPassword, 12);
    data.mustChangePassword = true;
  }

  const updated = await prisma.user.update({
    where: { id: params.id },
    data,
    select: { id: true, username: true, role: true, mustChangePassword: true },
  });

  await logAudit({
    userId: user!.id,
    action: "USER_UPDATE",
    entityType: "User",
    entityId: params.id,
    details: { roleChanged: !!role, passwordReset: !!resetPassword },
  });

  return NextResponse.json({ user: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER"])) {
    return NextResponse.json({ error: "Réservé au Superuser" }, { status: 403 });
  }

  if (params.id === user!.id) {
    return NextResponse.json({ error: "Impossible de supprimer votre propre compte" }, { status: 400 });
  }

  await prisma.user.delete({ where: { id: params.id } });

  await logAudit({
    userId: user!.id,
    action: "USER_DELETE",
    entityType: "User",
    entityId: params.id,
  });

  return NextResponse.json({ success: true });
}
