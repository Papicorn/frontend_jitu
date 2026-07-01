"use client";

import { usePathname } from "next/navigation";
import Sidebar from "@/components/partials/Sidebar";

export default function ResponsiveLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  // Paths that should not have the app layout (login, register, activation, landing)
  const isAuthRoute = pathname === "/" || pathname?.startsWith("/auth") || pathname?.startsWith("/activation");

  if (isAuthRoute) {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-[#F4F7FE] w-full text-zinc-700">
      {/* Sidebar - Visible on desktop and tablet screens */}
      <Sidebar />

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 min-h-screen relative">
        {children}
      </main>
    </div>
  );
}
