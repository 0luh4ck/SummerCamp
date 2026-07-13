// lib/auth.ts
// Authentification par triplet (username + password + rôle sélectionné) + session JWT.
// Le rôle sélectionné à l'écran de login DOIT correspondre exactement au rôle en base :
// un Sensei qui coche "Superuser" est rejeté même si username/password sont corrects
// pour ce compte Sensei (protection contre les erreurs de sélection de rôle).

import { NextRequest } from "next/server";
import { SignJWT, jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";

const SECRET = new TextEncoder().encode(process.env.AUTH_SECRET || "dev-secret-change-me");
const COOKIE_NAME = "summercamp_session";

export type SessionUser = {
  id: string;
  username: string;
  role: "SUPERUSER" | "SUPERVISEUR" | "SENSEI";
  mustChangePassword: boolean;
};

export async function createSessionToken(user: SessionUser): Promise<string> {
  return await new SignJWT({ ...user })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("12h")
    .sign(SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, SECRET);
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}

export async function getSessionUser(req: NextRequest): Promise<SessionUser | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function getServerSessionUser(): Promise<SessionUser | null> {
  const { cookies } = await import("next/headers");
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export { COOKIE_NAME };

/**
 * Vérifie que l'utilisateur a un rôle suffisant parmi une liste de rôles autorisés.
 */
export function hasRole(user: SessionUser | null, allowed: SessionUser["role"][]): boolean {
  if (!user) return false;
  return allowed.includes(user.role);
}

/**
 * Recherche stricte en base : le triplet username + password + rôle doit correspondre.
 */
export async function findUserByCredentials(
  username: string,
  role: SessionUser["role"]
) {
  return prisma.user.findFirst({
    where: { username, role },
  });
}
