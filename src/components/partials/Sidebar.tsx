"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const SETTINGS_KEY = "jitu_app_settings";
const DEFAULT_PROFILE_IMAGE = "/assets/image/profile.png";

export default function Sidebar() {
  const pathname = usePathname();
  const [profileImage, setProfileImage] = useState(DEFAULT_PROFILE_IMAGE);
  const [displayName, setDisplayName] = useState("Mitra JITU");
  const [isCollapsed, setIsCollapsed] = useState(false);

  const loadSettings = () => {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (parsed?.profilePhoto) {
        setProfileImage(parsed.profilePhoto);
      }

      if (parsed?.storeName && parsed.storeName.trim() !== "") {
        setDisplayName(parsed.storeName);
      } else {
        setDisplayName("Mitra JITU");
      }
    } catch (err) {
      console.error("Failed to load settings in Sidebar", err);
    }
  };

  useEffect(() => {
    loadSettings();
    
    // Read collapsed state from localStorage on client-side mount
    const saved = window.localStorage.getItem("jitu_sidebar_collapsed");
    if (saved === "true") {
      setIsCollapsed(true);
    }

    const handleToggle = () => {
      setIsCollapsed((prev) => {
        const next = !prev;
        window.localStorage.setItem("jitu_sidebar_collapsed", String(next));
        return next;
      });
    };

    window.addEventListener("jitu-toggle-sidebar", handleToggle);
    window.addEventListener("jitu-force-reload-pos", loadSettings);

    return () => {
      window.removeEventListener("jitu-toggle-sidebar", handleToggle);
      window.removeEventListener("jitu-force-reload-pos", loadSettings);
    };
  }, []);

  const menuItems = [
    {
      label: "Beranda",
      icon: "/assets/image/beranda.svg",
      href: "/dashboard",
      active: pathname === "/dashboard",
    },
    {
      label: "Produk POS",
      icon: "/assets/image/produk.svg",
      href: "/produk/pos",
      active: pathname.startsWith("/produk/pos"),
    },
    {
      label: "Konsinyasi",
      icon: "/assets/image/produk.svg",
      href: "/produk/konsinyasi",
      active: pathname.startsWith("/produk/konsinyasi"),
    },
    {
      label: "Kasir POS",
      icon: "/assets/image/transaksi.svg",
      href: "/transaksi/pos",
      active: pathname.startsWith("/transaksi/pos"),
    },
    {
      label: "Laporan",
      icon: "/assets/image/report.svg",
      href: "/laporan",
      active: pathname.startsWith("/laporan"),
    },
  ];

  return (
    <aside className={`hidden md:flex flex-col bg-white border-r border-zinc-200 h-screen sticky top-0 shrink-0 z-30 select-none transition-all duration-300 ${isCollapsed ? "w-20" : "w-64"}`}>
      {/* Brand Header */}
      <div className={`h-[76px] border-b border-zinc-100 flex items-center shrink-0 transition-all duration-300 ${isCollapsed ? "px-0 justify-center" : "px-6 justify-between"}`}>
        {!isCollapsed ? (
          <>
            <Link href="/dashboard" className="flex items-center gap-2">
              {/* <div className="relative w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-amber-400">
                <Image
                  src="/assets/image/logo.png"
                  width={22}
                  height={22}
                  alt="Logo JITU"
                  className="object-contain"
                />
              </div> */}
              
              <span className="font-black text-xl text-zinc-800 bg-gradient-to-r from-amber-500 to-amber-600 bg-clip-text text-transparent">
                JITU
              </span>
            </Link>
            <button 
              onClick={() => {
                const next = !isCollapsed;
                setIsCollapsed(next);
                window.localStorage.setItem("jitu_sidebar_collapsed", String(next));
              }}
              className="w-8 h-8 rounded-xl bg-amber-400 flex items-center justify-center text-white active:scale-90 hover:bg-amber-500 transition-all cursor-pointer shadow-md shadow-amber-400/20"
              title="Tutup Menu"
            >
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
              </svg>
            </button>
          </>
        ) : (
          <button 
            onClick={() => {
              const next = !isCollapsed;
              setIsCollapsed(next);
              window.localStorage.setItem("jitu_sidebar_collapsed", String(next));
            }}
            className="w-10 h-10 rounded-xl bg-amber-400 flex items-center justify-center text-white active:scale-90 hover:bg-amber-500 transition-all cursor-pointer shadow-md shadow-amber-400/20"
            title="Buka Menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 5l7 7-7 7M5 5l7 7-7 7" />
            </svg>
          </button>
        )}
      </div>

      {/* Navigation Menu Links */}
      <nav className={`flex-1 py-6 space-y-1.5 overflow-y-auto transition-all duration-300 ${isCollapsed ? "px-2.5" : "px-4"}`}>
        {!isCollapsed && (
          <p className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-400 px-3 mb-3">
            Menu Utama
          </p>
        )}
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex items-center rounded-xl font-bold text-[14px] transition-all duration-200 ${
              isCollapsed ? "justify-center p-3" : "gap-3 px-3.5 py-3"
            } ${
              item.active
                ? "bg-amber-400/10 text-amber-600 shadow-sm"
                : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
            }`}
            title={isCollapsed ? item.label : undefined}
          >
            <div
              className={`relative w-5 h-5 shrink-0 transition-all ${
                item.active ? "opacity-100" : "opacity-55 grayscale"
              }`}
            >
              <Image src={item.icon} alt={item.label} fill className="object-contain" />
            </div>
            {!isCollapsed && <span>{item.label}</span>}
            {!isCollapsed && item.active && (
              <span className="ml-auto w-1.5 h-6 bg-amber-500 rounded-full" />
            )}
          </Link>
        ))}
      </nav>

      {/* Profile & Footer Card at the Bottom */}
      <div className={`border-t border-zinc-100 bg-zinc-50/50 shrink-0 transition-all duration-300 ${isCollapsed ? "p-3" : "p-4"}`}>
        <div className={`flex items-center rounded-xl transition-all duration-300 ${isCollapsed ? "flex-col gap-4 py-2" : "gap-3 p-2 hover:bg-zinc-100/50"}`}>
          <Link href="/profile" className="relative w-10 h-10 rounded-xl overflow-hidden shadow-sm border border-white shrink-0 active:scale-95 transition-transform" title="Profil Toko">
            <Image
              src={profileImage}
              fill
              className="object-cover"
              alt="Profile"
            />
          </Link>
          {!isCollapsed ? (
            <>
              <div className="flex flex-col min-w-0 flex-1">
                <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-wider truncate">
                  Mitra POS
                </span>
                <Link
                  href="/profile"
                  className="text-[13px] font-black text-zinc-800 leading-none truncate hover:text-amber-500"
                >
                  {displayName}
                </Link>
              </div>
              <Link
                href="/auth/logout"
                className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-400 hover:bg-red-50 hover:text-red-500 transition-all active:scale-90"
                title="Keluar Akun"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth="2.5"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                  />
                </svg>
              </Link>
            </>
          ) : (
            <Link
              href="/auth/logout"
              className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-450 hover:bg-red-50 hover:text-red-500 transition-all active:scale-90"
              title="Keluar Akun"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="2.5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                />
              </svg>
            </Link>
          )}
        </div>
      </div>
    </aside>
  );
}
