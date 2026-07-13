"use client";
// app/(dashboard)/layout.tsx
// Layout premium du dashboard : sidebar fixe + zone de contenu avec header.

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import ThemeToggle from "@/components/ThemeToggle";

const ALL_NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: "📊" },
  { href: "/children", label: "Enfants", icon: "👦" },
  { href: "/attendance", label: "Présence", icon: "✅" },
  { href: "/close-day", label: "Clôture du jour", icon: "🔒", roles: ["SUPERUSER", "SUPERVISEUR"] },
  { href: "/exports", label: "Exports CSV", icon: "📁", roles: ["SUPERUSER", "SUPERVISEUR"] },
  { href: "/users", label: "Comptes", icon: "👤", roles: ["SUPERUSER"] },
  { href: "/audit", label: "Journal d'audit", icon: "📋", roles: ["SUPERUSER"] },
];

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [user, setUser] = useState<{ username: string; role: string } | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => setUser(data))
      .catch(() => {});
  }, []);

  const navItems = ALL_NAV_ITEMS.filter(
    (item) => !item.roles || (user && item.roles.includes(user.role))
  );

  return (
    <div className="flex min-h-screen">
      {/* Mobile Header with Hamburger */}
      <div className="lg:hidden fixed top-0 left-0 right-0 z-30 flex h-16 items-center justify-between border-b px-4"
           style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}>
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg"
               style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}>
            <span className="text-sm font-bold text-white">S</span>
          </div>
          <span className="font-bold" style={{ color: 'var(--fg)' }}>SummerCamp</span>
        </div>
        <button onClick={() => setSidebarOpen(true)} className="p-2" style={{ color: 'var(--fg)' }}>
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/50 lg:hidden backdrop-blur-sm transition-opacity"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-64 flex-col border-r transition-transform duration-300 ease-in-out lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
        style={{ borderColor: 'var(--border)', backgroundColor: 'var(--bg-secondary)' }}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl"
                 style={{ background: 'linear-gradient(135deg, #2563EB, #1D4ED8)' }}>
              <span className="text-lg font-bold text-white">S</span>
            </div>
            <div>
              <h1 className="text-lg font-bold" style={{ color: 'var(--fg)' }}>SummerCamp</h1>
              <p className="text-xs" style={{ color: 'var(--fg-secondary)' }}>Gestion de présence</p>
            </div>
          </div>
          {/* Close button for mobile */}
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-2" style={{ color: 'var(--fg-secondary)' }}>
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || 
              (item.href !== "/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={`nav-link ${isActive ? "active" : ""}`}
              >
                <span className="text-lg">{item.icon}</span>
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User Info & Footer */}
        <div className="border-t px-4 py-4" style={{ borderColor: 'var(--border)' }}>
          {user && (
            <div className="mb-4 flex items-center gap-3 rounded-lg p-2" style={{ backgroundColor: 'var(--bg)', border: '1px solid var(--border)' }}>
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-900/30 dark:text-blue-400 font-bold text-sm flex-shrink-0">
                {user.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="truncate text-sm font-semibold" style={{ color: 'var(--fg)' }}>
                  {user.username}
                </span>
                <span className="text-[10px] uppercase font-bold tracking-wider text-blue-500">
                  {user.role}
                </span>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between">
            <ThemeToggle />
            <button
              onClick={async () => {
                await fetch('/api/auth/logout', { method: 'POST' });
                window.location.href = '/login';
              }}
              className="text-xs font-medium transition-colors hover:text-red-500"
              style={{ color: 'var(--fg-secondary)' }}
            >
              Déconnexion
            </button>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 w-full lg:ml-64 p-4 lg:p-8 pt-20 lg:pt-8 page-enter overflow-x-hidden">
        {children}
      </main>
    </div>
  );
}
