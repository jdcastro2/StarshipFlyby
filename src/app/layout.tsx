import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Starship Flyby",
  description: "Tu próxima reunión, volando en un Starship.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="monitor-glow min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
