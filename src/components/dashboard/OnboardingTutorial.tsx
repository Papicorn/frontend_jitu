"use client";

import { useEffect, useState, useRef } from "react";

interface Step {
  id: string;
  title: string;
  description: string;
}

const steps: Step[] = [
  {
    id: "tutorial-navtop",
    title: "Halo, Selamat Datang! 👋",
    description: "Di sini Anda bisa mengelola profil akun atau mengakses pusat bantuan dengan cepat."
  },
  {
    id: "tutorial-welcomer",
    title: "Identitas Toko",
    description: "Bagian ini menampilkan ringkasan profil, sapaan hangat untuk Anda."
  },
  {
    id: "tutorial-navigation",
    title: "Pusat Kendali JITU",
    description: "Akses fitur utama di sini! Mulai dari mengelola bahan baku untuk toko anda hingga melihat laporan keuangan anda selama menjalani bisnis."
  },
  {
    id: "tutorial-recent",
    title: "Performa Hari Ini 📈",
    description: "Pantau perkembangan bisnis Anda secara real-time melalui data laba bersih dan omzet yang masuk hari ini."
  },
  {
    id: "tutorial-top-products",
    title: "Produk Terlaris 🏆",
    description: "Cek produk apa saja yang menjadi primadona. Peringkat produk andalan Anda akan ditampilkan di bagian ini."
  },
  {
    id: "tutorial-grafik",
    title: "Analisis Bisnis 📊",
    description: "Grafik ini menunjukkan tren penjualan tiap bulan agar Anda lebih mudah menentukan strategi bisnis ke depannya."
  },
  {
    id: "tutorial-consignee",
    title: "Monitor Penitipan 📦",
    description: "Pantau ketersediaan stok yang Anda titipkan di mitra toko lain. Pastikan produk selalu tersedia untuk pelanggan."
  },
  {
    id: "tutorial-alerts",
    title: "Pemberitahuan Penting 🚨",
    description: "Dapatkan peringatan otomatis saat stok menipis atau ada informasi penting lainnya yang membutuhkan perhatian Anda."
  },
  {
    id: "tutorial-navbot",
    title: "Menu Navigasi 🧭",
    description: "Gunakan menu bawah untuk berpindah halaman dengan mudah: Beranda, Produk, Konsinyasi, Kasir, hingga Laporan."
  }
];

export default function OnboardingTutorial() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [spotlightRect, setSpotlightRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    const completed = localStorage.getItem("jitu_onboarding_completed");
    if (!completed) {
      setIsVisible(true);
    }

    const handleRestart = () => {
      setCurrentStep(0);
      setIsVisible(true);
      localStorage.removeItem("jitu_onboarding_completed");
    };

    window.addEventListener("jitu-restart-tutorial", handleRestart as EventListener);
    // Tambahkan delay kecil agar DOM ter-render dulu sebelum update spotlight
    if (!completed) updateSpotlight();

    return () => window.removeEventListener("jitu-restart-tutorial", handleRestart as EventListener);
  }, []);

  useEffect(() => {
    // Sinyal ke komponen lain bahwa tutorial aktif/tidak
    const event = new CustomEvent("jitu-tutorial-toggle", { detail: { active: isVisible } });
    window.dispatchEvent(event);

    if (isVisible) {
      updateSpotlight();
      window.addEventListener("resize", updateSpotlight);
      window.addEventListener("scroll", updateSpotlight);
    }
    return () => {
      window.removeEventListener("resize", updateSpotlight);
      window.removeEventListener("scroll", updateSpotlight);
    };
  }, [isVisible, currentStep]);

  const updateSpotlight = () => {
    const target = document.getElementById(steps[currentStep].id);
    if (target) {
      const rect = target.getBoundingClientRect();
      setSpotlightRect(rect);

      // Gunakan scrollIntoView dengan block center agar elemen tepat di tengah layar
      target.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleFinish();
    }
  };

  const handleFinish = () => {
    setIsVisible(false);
    localStorage.setItem("jitu_onboarding_completed", "true");
  };

  if (!isVisible || !spotlightRect) return null;

  return (
    <div className="fixed inset-0 z-[9999] pointer-events-none transition-all duration-500">
      <svg className="absolute inset-0 w-full h-full pointer-events-auto">
        <defs>
          <mask id="spotlight-mask">
            <rect width="100%" height="100%" fill="white" />
            <rect
              x={spotlightRect.left - 8}
              y={spotlightRect.top - 8}
              width={spotlightRect.width + 16}
              height={spotlightRect.height + 16}
              rx="24"
              fill="black"
              className="transition-all duration-500"
            />
          </mask>
        </defs>
        <rect
          width="100%"
          height="100%"
          fill="black"
          fillOpacity="0.75"
          mask="url(#spotlight-mask)"
          className="backdrop-blur-[2px] transition-all duration-500"
        />
      </svg>

      <div
        className="absolute z-[10000] pointer-events-auto transition-all duration-500 p-5 w-[320px]"
        style={{
          left: Math.max(20, Math.min(window.innerWidth - 340, spotlightRect.left + (spotlightRect.width / 2) - 160)),
          top: spotlightRect.bottom + 320 > window.innerHeight 
            ? Math.max(20, spotlightRect.top - 320) // Jika di bawah sempit, taruh di atas
            : spotlightRect.bottom + 20 // Jika cukup ruang, taruh di bawah
        }}
      >
        <div className="bg-white rounded-[2.5rem] p-6 shadow-2xl border border-amber-100 flex flex-col space-y-4 relative">
          <div
            className={`absolute w-4 h-4 bg-white border-l border-t border-amber-100 rotate-45 left-1/2 -translate-x-1/2 ${
              spotlightRect.bottom + 320 > window.innerHeight ? 'bottom-[-9px] border-l-0 border-t-0 border-r border-b' : 'top-[-9px]'
            }`}
          />

          <div className="flex flex-col space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black uppercase tracking-widest text-amber-500">Tur JITU • {currentStep + 1}/{steps.length}</span>
              <button onClick={handleFinish} className="text-[10px] font-bold text-zinc-300 hover:text-rose-400 transition-colors uppercase">Lewati</button>
            </div>
            <h3 className="text-xl font-black text-zinc-900 leading-tight">{steps[currentStep].title}</h3>
          </div>

          <p className="text-[13px] font-bold text-zinc-500 leading-relaxed italic">
            "{steps[currentStep].description}"
          </p>

          <button
            onClick={handleNext}
            className="w-full py-4 rounded-2xl bg-amber-500 text-white text-[13px] font-black shadow-lg shadow-amber-500/30 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            {currentStep === steps.length - 1 ? (
              <>Selesai & Mulai Jualan! 🚀</>
            ) : (
              <>Lanjut Bro <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}><path d="M9 5l7 7-7 7" /></svg></>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
