import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "Mis Proyectos",
  description: "Gestión de proyectos y cobros",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={`${geist.variable} font-sans`} style={{ minHeight: "100vh" }}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <Sidebar />
          {/* Desktop: left margin for sidebar. Mobile: top + bottom bar padding */}
          <main className="md:ml-56 pt-14 md:pt-0 pb-16 md:pb-0" style={{ minHeight: "100vh" }}>
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
