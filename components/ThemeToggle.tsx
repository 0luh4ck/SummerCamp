"use client";
// components/ThemeToggle.tsx
// Switch premium Mode Clair / Mode Sombre avec animation.

import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  const isDark = theme === "dark";

  return (
    <button
      onClick={() => setTheme(isDark ? "light" : "dark")}
      className="relative flex h-8 w-16 items-center rounded-full p-1 transition-all duration-300"
      style={{
        backgroundColor: isDark ? 'rgba(59, 130, 246, 0.2)' : 'rgba(0, 0, 0, 0.08)',
      }}
      aria-label="Basculer le mode clair/sombre"
    >
      <div
        className="flex h-6 w-6 items-center justify-center rounded-full shadow-sm transition-all duration-300"
        style={{
          transform: isDark ? 'translateX(32px)' : 'translateX(0)',
          backgroundColor: isDark ? '#3B82F6' : '#FCD34D',
        }}
      >
        <span className="text-xs">{isDark ? "🌙" : "☀️"}</span>
      </div>
    </button>
  );
}
