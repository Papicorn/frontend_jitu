"use client";

import Link from "next/link";

export default function LaporanHome() {
  return (
    <div className="w-full">
      <div className="space-y-4 flex flex-col pt-2">
        <Link href="/laporan/kasir" className="group block outline-none">
          <div className="bg-gradient-to-br from-white to-zinc-50 rounded-[2rem] shadow-sm border border-zinc-200/60 p-5 flex items-center justify-between transition-all duration-300 group-hover:shadow-md group-hover:border-amber-300 group-active:scale-[0.98]">
            <div>
              <p className="text-[16px] font-extrabold text-zinc-800 mb-1 group-hover:text-amber-600 transition-colors">Laporan Kasir POS</p>
              <p className="text-[12px] font-medium text-zinc-500">Analitik total penjualan tunai & non-tunai langsung di toko.</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-zinc-100/80 flex items-center justify-center shrink-0 group-hover:bg-amber-100 transition-colors">
              <svg className="w-5 h-5 text-zinc-400 group-hover:text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </Link>

        <Link href="/laporan/konsinyasi" className="group block outline-none">
          <div className="bg-gradient-to-br from-white to-zinc-50 rounded-[2rem] shadow-sm border border-zinc-200/60 p-5 flex items-center justify-between transition-all duration-300 group-hover:shadow-md group-hover:text-amber-600 group-hover:border-amber-300 group-active:scale-[0.98]">
            <div>
              <p className="text-[16px] font-extrabold text-zinc-800 mb-1 transition-colors">Laporan Penitipan</p>
              <p className="text-[12px] font-medium text-zinc-500">Rangkuman barang laku & total komisi konsinyasi terselesaikan.</p>
            </div>
            <div className="w-10 h-10 rounded-full bg-zinc-100/80 flex items-center justify-center shrink-0 group-hover:bg-amber-100 transition-colors">
              <svg className="w-5 h-5 text-zinc-400 group-hover:text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </Link>
      </div>

      {/* AI Analysis Entry — Special Featured Card */}
      <div className="mt-6">
        <p className="text-[10px] font-black uppercase tracking-widest text-zinc-400 mb-3 px-1">Fitur Unggulan</p>
        <Link href="/laporan/analisis-ai" className="group block outline-none">
          <div className="bg-gradient-to-br from-amber-400 to-amber-500 rounded-[2rem] shadow-md shadow-amber-400/30 p-5 flex items-center justify-between transition-all duration-300 group-hover:shadow-lg group-hover:shadow-amber-400/40 group-active:scale-[0.98]">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center shrink-0 text-xl backdrop-blur-sm">
                ✦
              </div>
              <div>
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-[16px] font-extrabold text-zinc-950">Analisis Bisnis AI</p>
                  <span className="bg-zinc-950/10 text-zinc-950 text-[8px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full">BETA</span>
                </div>
                <p className="text-[12px] font-semibold text-zinc-900/60">Rekomendasi pasar, prediksi, dan strategi pintar.</p>
              </div>
            </div>
            <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0 backdrop-blur-sm">
              <svg className="w-4 h-4 text-zinc-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </div>
        </Link>
      </div>

      <div className="bg-amber-50 text-amber-600/80 border border-amber-100/50 rounded-xl px-4 py-3 text-[11px] font-semibold mt-6 flex items-start gap-2">
        <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
        <span>Data laporan yang ditampilkan disimpan di memori perangkat lokal. Untuk mencadangkan data agar tidak hilang, tekan tombol sinkronisasi saat terhubung ke internet.</span>
      </div>
    </div>
  );
}
