// app/api/users/route.ts
// Gestion des comptes — RÉSERVÉ AU SUPERUSER.
// GET  -> liste des comptes (Superviseurs, Senseis, autres Superuser)
// POST -> création manuelle d'un compte, avec mot de passe temporaire haché
//         et changement obligatoire à la première connexion.

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getSessionUser, hasRole } from "@/lib/auth";
import { logAudit } from "@/lib/audit";

export async function GET(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER"])) {
    return NextResponse.json({ error: "Réservé au Superuser" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      username: true,
      role: true,
      mustChangePassword: true,
      createdAt: true,
      createdBy: { select: { username: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ users });
}

export async function POST(req: NextRequest) {
  const user = await getSessionUser(req);
  if (!hasRole(user, ["SUPERUSER"])) {
    return NextResponse.json({ error: "Réservé au Superuser" }, { status: 403 });
  }

  const { username, temporaryPassword, role } = await req.json();

  if (!username || !temporaryPassword || !role) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }
  if (!["SUPERVISEUR", "SENSEI", "SUPERUSER"].includes(role)) {
    return NextResponse.json({ error: "Rôle invalide" }, { status: 400 });
  }
  if (temporaryPassword.length < 8) {
    return NextResponse.json({ error: "Mot de passe temporaire trop court (min 8 caractères)" }, { status: 400 });
  }

  const existing = await prisma.user.findUnique({ where: { username } });
  if (existing) {
    return NextResponse.json({ error: "Ce nom d'utilisateur existe déjà" }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(temporaryPassword, 12);

  const newUser = await prisma.user.create({
    data: {
      username,
      passwordHash,
      role,
      mustChangePassword: true, // forcé au changement dès la 1ère connexion
      createdById: user!.id,
    },
    select: { id: true, username: true, role: true, createdAt: true },
  });

  await logAudit({
    userId: user!.id,
    action: "USER_CREATE",
    entityType: "User",
    entityId: newUser.id,
    details: { username, role },
  });

  return NextResponse.json({ user: newUser }, { status: 201 });
}
