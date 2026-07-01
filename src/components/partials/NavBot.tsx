"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";

export default function NavBot() {
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    // Prefetch utama supaya pindah tab lebih cepat di koneksi lambat
    ["/dashboard", "/produk/pos", "/transaksi/pos", "/laporan"].forEach((route) => {
      router.prefetch(route);
    });
  }, [router]);

  const navItems = [
    { label: "Beranda", icon: "/assets/image/beranda.svg", href: "/dashboard", active: pathname === "/dashboard" },
    { label: "Produk", icon: "/assets/image/produk.svg", href: "/produk/pos", active: pathname.startsWith("/produk/pos") },
    { label: "Konsinyasi", icon: "/assets/image/produk.svg", href: "/produk/konsinyasi", active: pathname.startsWith("/produk/konsinyasi"), isCenter: true },
    { label: "Kasir", icon: "/assets/image/transaksi.svg", href: "/transaksi/pos", active: pathname.startsWith("/transaksi/pos") },
    { label: "Laporan", icon: "/assets/image/report.svg", href: "/laporan", active: pathname.startsWith("/laporan") },
  ];

  return (
    <div id="tutorial-navbot" className="fixed bottom-6 left-0 right-0 z-50 px-6 flex justify-center pointer-events-none md:hidden">
      <nav className="w-full max-w-[420px] bg-white rounded-[2.5rem] shadow-[0_15px_40px_rgba(0,0,0,0.12)] border border-zinc-100 flex items-center h-[80px] relative pointer-events-auto">
        
        <div className="flex w-full items-end py-3">
          {navItems.map((item, idx) => (
            <Link 
              key={item.href} 
              href={item.href} 
              className={`flex-1 flex flex-col items-center justify-end relative ${item.isCenter ? "h-0" : ""}`}
            >
              {item.isCenter ? (
                <div className="absolute -top-22.3 flex flex-col items-center">
                  <div className={`w-18 h-18 rounded-full flex items-center justify-center shadow-xl transition-all duration-300 active:scale-95 border-[6px] border-[#F4F7FE] ${item.active ? "bg-amber-400 shadow-amber-500/40" : "bg-amber-500 shadow-amber-600/30"}`}>
                    <div className="relative w-9 h-9 brightness-0 invert">
                      <Image src={item.icon} alt={item.label} fill />
                    </div>
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-tighter mt-1 transition-colors ${item.active ? "text-amber-600" : "text-zinc-500"}`}>
                    {item.label}
                  </span>
                </div>
              ) : (
                <div className={`flex flex-col items-center transition-all duration-300 active:scale-90 ${item.active ? "translate-y-[-2px]" : ""}`}>
                  <div className={`relative w-6 h-6 mb-1.5 transition-all duration-300 ${item.active ? "drop-shadow-[0_0_8px_rgba(251,191,36,0.2)]" : "opacity-50 grayscale"}`}>
                    <Image src={item.icon} alt={item.label} fill />
                  </div>
                  <span className={`text-[9px] font-black uppercase tracking-widest transition-colors duration-300 ${item.active ? "text-[#FBCA24]" : "text-zinc-400"}`}>
                    {item.label}
                  </span>
                  {item.active && (
                    <div className="absolute -bottom-2 w-5 h-1.5 bg-[#FBCA24] rounded-full shadow-[0_4px_10px_rgba(251,191,36,0.6)]" />
                  )}
                </div>
              )}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
