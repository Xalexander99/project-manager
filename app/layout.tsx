import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { ThemeProvider } from "next-themes";
import { Sidebar } from "@/components/Sidebar";
import "./globals.css";

const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans" });

export const metadata: Metadata = {
  title: "Mis Proyectos",
  description: "Gestión de proyectos y cobros",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={geist.variable} style={{ minHeight: "100vh" }}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem>
          <Sidebar />
          <main style={{ marginLeft: "224px", minHeight: "100vh", padding: "0" }}>
            {children}
          </main>
        </ThemeProvider>
      </body>
    </html>
  );
}
