import { Sidebar } from "@/components/Sidebar";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Sidebar />
      <main className="md:ml-56 pt-14 md:pt-0 pb-16 md:pb-0" style={{ minHeight: "100vh" }}>
        {children}
      </main>
    </>
  );
}
