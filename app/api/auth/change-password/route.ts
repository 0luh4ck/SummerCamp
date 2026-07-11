// app/api/auth/change-password/route.ts
// Changement de mot de passe — obligatoire à la première connexion (mustChangePassword = true),
// mais réutilisable à tout moment ensuite.

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser, createSessionToken, COOKIE_NAME } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function POST(req: NextRequest) {
  const sessionUser = await getSessionUser(req);
  if (!sessionUser) {
    return NextResponse.json({ error: "Non authentifié" }, { status: 401 });
  }

  const { newPassword } = await req.json();
  if (!newPassword || newPassword.length < 8) {
    return NextResponse.json(
      { error: "Le mot de passe doit contenir au moins 8 caractères" },
      { status: 400 }
    );
  }

  const passwordHash = await bcrypt.hash(newPassword, 12);

  await prisma.user.update({
    where: { id: sessionUser.id },
    data: { passwordHash, mustChangePassword: false },
  });

  await logAudit({
    userId: sessionUser.id,
    action: "PASSWORD_CHANGE",
    entityType: "User",
    entityId: sessionUser.id,
  });

  // Mettre à jour le cookie de session pour que mustChangePassword soit false
  const updatedSessionUser = {
    ...sessionUser,
    mustChangePassword: false,
  };
  const newToken = await createSessionToken(updatedSessionUser);

  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: COOKIE_NAME,
    value: newToken,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12, // 12h
  });

  return response;
}
