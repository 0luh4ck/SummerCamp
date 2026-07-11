// app/layout.tsx
import "./globals.css";
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

export const metadata = {
  title: "SummerCamp — Gestion de présence",
  description: "Gestion de la présence des enfants du camp SummerCamp",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-screen antialiased" style={{ backgroundColor: 'var(--bg)', color: 'var(--fg)' }}>
        <ThemeProvider attribute="class" defaultTheme="light">
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
