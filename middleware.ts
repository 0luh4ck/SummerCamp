// middleware.ts
// Protège toutes les routes du dashboard : redirige vers /login si non authentifié,
// et vers /change-password si un changement de mot de passe est obligatoire.

import { NextRequest, NextResponse } from "next/server";
import { verifySessionToken, COOKIE_NAME } from "@/lib/auth";

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isPublic = pathname.startsWith("/login") || pathname.startsWith("/api/auth/login");
  if (isPublic) return NextResponse.next();

  const token = req.cookies.get(COOKIE_NAME)?.value;
  const user = token ? await verifySessionToken(token) : null;

  if (!user) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const isChangePasswordRoute = pathname.startsWith("/change-password") || pathname.startsWith("/api/auth/change-password");

  if (user.mustChangePassword && !isChangePasswordRoute) {
    return NextResponse.redirect(new URL("/change-password", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
