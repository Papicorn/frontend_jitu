"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const AUTH_TOKEN_KEY = "jitu_auth_token";
const AUTH_USER_KEY = "jitu_auth_user";
const ACTIVATION_VERIFIED_KEY = "jitu_activation_verified";

export default function LogoutPage() {
  const router = useRouter();

  useEffect(() => {
    // Clear all authentication and activation session data
    localStorage.removeItem(AUTH_TOKEN_KEY);
    localStorage.removeItem(AUTH_USER_KEY);
    // Note: We might want to keep the device ID for potential re-activation, 
    // but the session flag should be cleared to force re-verification.
    localStorage.removeItem(ACTIVATION_VERIFIED_KEY);

    // Redirect to login page
    router.replace("/auth/login");
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F4F7FE] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-3 border-zinc-300 border-t-zinc-800 rounded-full animate-spin" />
        <p className="text-sm text-zinc-600 font-medium">Sedang keluar...</p>
      </div>
    </div>
  );
}
