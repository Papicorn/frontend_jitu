"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";

const AUTH_TOKEN_KEY = "jitu_auth_token";

// Rute yang bebas diakses tanpa login
const PUBLIC_ROUTES = ["/auth/login", "/auth/register"];

export default function AuthGuard({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const checkAuth = () => {
      const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
      const isPublicRoute = PUBLIC_ROUTES.includes(pathname);

      if (!token && !isPublicRoute) {
        setAuthorized(false);
        router.replace("/auth/login");
      } else {
        setAuthorized(true);
      }
    };

    checkAuth();
  }, [pathname, router]);

  // Jika belum authorized dan bukan rute publik, tampilkan layar kosong / loading sebentar sebelum redirect
  const isPublicRoute = PUBLIC_ROUTES.includes(pathname);
  if (!authorized && !isPublicRoute) {
    return (
      <div className="min-h-screen bg-zinc-50 flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-yellow-400 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return <>{children}</>;
}
