// app/api/auth/login/route.ts
// Connexion : rejette strictement si (username + password + rôle sélectionné)
// ne correspond pas exactement aux données en base.

import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { findUserByCredentials, createSessionToken, COOKIE_NAME } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const { username, password, role } = await req.json();

  if (!username || !password || !role) {
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });
  }

  // Recherche stricte sur username + rôle sélectionné (pas juste username seul)
  const user = await findUserByCredentials(username, role);

  if (!user) {
    // Ne pas préciser si c'est le username, le mot de passe ou le rôle qui est faux
    return NextResponse.json({ error: "Identifiants ou rôle incorrects" }, { status: 401 });
  }

  const passwordOk = await bcrypt.compare(password, user.passwordHash);
  if (!passwordOk) {
    return NextResponse.json({ error: "Identifiants ou rôle incorrects" }, { status: 401 });
  }

  const token = await createSessionToken({
    id: user.id,
    username: user.username,
    role: user.role,
    mustChangePassword: user.mustChangePassword,
  });

  const response = NextResponse.json({
    success: true,
    mustChangePassword: user.mustChangePassword,
  });

  response.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12, // 12h
  });

  return response;
}
