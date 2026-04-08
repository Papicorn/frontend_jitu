"use client";

import Image from "next/image";
import Link from "next/link";
import { ChangeEvent, FormEvent, useMemo, useState } from "react";
import NavtopDashboard from "@/components/dashboard/NavtopDashboard";
import NavBot from "@/components/partials/NavBot";
import { useAutoSync } from "@/lib/syncEngine";

import { CONFIG } from "@/lib/config";

interface AppSettings {
  storeName: string;
  ownerName: string;
  ownerEmail: string;
  ownerPhone: string;
  profilePhoto: string;
}

const STORAGE_KEY = "jitu_app_settings";
const LAST_SYNC_KEY = "jitu_last_sync_at";
const BACKEND_SYNC_URL = `${CONFIG.API_URL}/api/sync/pos`;
const AUTH_TOKEN_KEY = "jitu_auth_token";

const SYNCABLE_ITEMS = [
  { key: "jitu_app_settings", label: "Pengaturan Aplikasi" },
  { key: "jitu_products", label: "Produk POS" },
  { key: "jitu_pos_transactions", label: "Transaksi POS" },
  { key: "jitu_consignment_stores", label: "Data Toko Konsinyasi" },
  { key: "jitu_consignment_titipan", label: "Data Titipan Konsinyasi" },
] as const;

const defaultSettings: AppSettings = {
  storeName: "",
  ownerName: "",
  ownerEmail: "",
  ownerPhone: "",
  profilePhoto: "",
};

const getInitialSettings = (): AppSettings => {
  if (typeof window === "undefined") return defaultSettings;

  try {
    const savedData = window.localStorage.getItem(STORAGE_KEY);
    if (!savedData) return defaultSettings;
    return JSON.parse(savedData) as AppSettings;
  } catch (err) {
    console.error("Failed parse settings", err);
    return defaultSettings;
  }
};

export default function ProfileSettingsPage() {
  const [form, setForm] = useState<AppSettings>(getInitialSettings);
  const [saved, setSaved] = useState(false);
  const [syncStatus, setSyncStatus] = useState<string>("");
  const { forcePush, status: pushStatus } = useAutoSync(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<string>(() => {
    if (typeof window === "undefined") return "";
    return window.localStorage.getItem(LAST_SYNC_KEY) ?? "";
  });

  const handleChange = (field: keyof AppSettings, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setSaved(false);
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      setForm((prev) => ({ ...prev, profilePhoto: result }));
      setSaved(false);
    };
    reader.readAsDataURL(file);
  };

  const syncSummary = useMemo(() => {
    if (typeof window === "undefined") return [];

    return SYNCABLE_ITEMS.map((item) => {
      const raw = window.localStorage.getItem(item.key);
      if (!raw) {
        return { ...item, count: 0, hasData: false };
      }

      try {
        const parsed = JSON.parse(raw) as unknown;
        if (Array.isArray(parsed)) {
          return { ...item, count: parsed.length, hasData: parsed.length > 0 };
        }
        if (parsed && typeof parsed === "object") {
          return { ...item, count: Object.keys(parsed as Record<string, unknown>).length, hasData: true };
        }
        return { ...item, count: 1, hasData: true };
      } catch {
        return { ...item, count: raw.length, hasData: true };
      }
    });
  }, [saved, lastSyncedAt]);

  const handleSync = async () => {
    setSyncStatus("Memulai sinkronisasi...");
    try {
      await forcePush();
      const now = new Date().toISOString();
      setLastSyncedAt(now);
      setSyncStatus("Sinkronisasi berhasil!");
    } catch (err: any) {
      setSyncStatus(`Sinkron gagal: ${err.message}`);
    }
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(form));
    setSaved(true);
  };

  return (
    <main className="min-h-dvh bg-[#F4F7FE] relative flex flex-col pb-34">
      <NavtopDashboard title="Pengaturan Aplikasi" showBackButton={true} backUrl="/profile" />

      <div className="w-full max-w-[430px] px-5 sm:px-4 mx-auto flex-1 pt-6">
        <form onSubmit={handleSubmit} className="flex flex-col space-y-6">
          
          {/* Group 1: Informasi Toko */}
          <div className="bg-white rounded-[2rem] p-6 shadow-sm shadow-zinc-200/50 border border-zinc-100 space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-50 pb-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                </div>
                <p className="text-[13px] font-black uppercase tracking-widest text-zinc-500">Identitas Bisnis</p>
            </div>

            <label htmlFor="storeName" className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 ml-1">Nama Toko</span>
              <div className="bg-zinc-50 border border-zinc-200/60 rounded-xl px-4 py-3 h-[52px] flex items-center shadow-inner focus-within:bg-white focus-within:border-amber-400 focus-within:ring-4 focus-within:ring-amber-500/10 transition-all">
                <input
                  id="storeName"
                  type="text"
                  className="bg-transparent outline-none w-full text-[14px] font-bold text-zinc-700 placeholder:text-zinc-300"
                  value={form.storeName}
                  onChange={(e) => handleChange("storeName", e.target.value)}
                  placeholder="Contoh: Toko Berkah JITU"
                />
              </div>
            </label>
          </div>

          {/* Group 2: Informasi Pemilik */}
          <div className="bg-white rounded-[2rem] p-6 shadow-sm shadow-zinc-200/50 border border-zinc-100 space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-50 pb-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                </div>
                <p className="text-[13px] font-black uppercase tracking-widest text-zinc-500">Data Personal Pemilik</p>
            </div>

            <label htmlFor="ownerName" className="flex flex-col space-y-1.5 focus-within:text-blue-600 transition-colors">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 ml-1">Nama Lengkap</span>
              <div className="bg-zinc-50 border border-zinc-200/60 rounded-xl px-4 py-3 h-[52px] flex items-center shadow-inner focus-within:bg-white focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                <input
                  id="ownerName"
                  type="text"
                  className="bg-transparent outline-none w-full text-[14px] font-bold text-zinc-700 placeholder:text-zinc-300"
                  value={form.ownerName}
                  onChange={(e) => handleChange("ownerName", e.target.value)}
                  placeholder="Nama sesuai KTP"
                />
              </div>
            </label>

            <label htmlFor="ownerEmail" className="flex flex-col space-y-1.5 focus-within:text-blue-600 transition-colors">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 ml-1">Email Aktif</span>
              <div className="bg-zinc-50 border border-zinc-200/60 rounded-xl px-4 py-3 h-[52px] flex items-center shadow-inner focus-within:bg-white focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                <input
                  id="ownerEmail"
                  type="email"
                  className="bg-transparent outline-none w-full text-[14px] font-bold text-zinc-700 placeholder:text-zinc-300"
                  value={form.ownerEmail}
                  onChange={(e) => handleChange("ownerEmail", e.target.value)}
                  placeholder="email@bisnisanda.com"
                />
              </div>
            </label>

            <label htmlFor="ownerPhone" className="flex flex-col space-y-1.5 focus-within:text-blue-600 transition-colors">
              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 ml-1">Nomor WhatsApp</span>
              <div className="bg-zinc-50 border border-zinc-200/60 rounded-xl px-4 py-3 h-[52px] flex items-center shadow-inner focus-within:bg-white focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all">
                <input
                  id="ownerPhone"
                  type="tel"
                  className="bg-transparent outline-none w-full text-[14px] font-bold text-zinc-700 placeholder:text-zinc-300"
                  value={form.ownerPhone}
                  onChange={(e) => handleChange("ownerPhone", e.target.value)}
                  placeholder="0812xxxx"
                />
              </div>
            </label>
          </div>

          {/* Group 3: Personalisasi Profil */}
          <div className="bg-white rounded-[2rem] p-6 shadow-sm shadow-zinc-200/50 border border-zinc-100 space-y-4">
            <div className="flex items-center gap-2 border-b border-zinc-50 pb-3 mb-2">
                <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center text-emerald-600">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                </div>
                <p className="text-[13px] font-black uppercase tracking-widest text-zinc-500">Citra Visual Profil</p>
            </div>

            <div className="flex flex-col space-y-4">
                <div className="flex items-center gap-5">
                    <div className="relative w-24 h-24 rounded-[2rem] overflow-hidden border-4 border-zinc-50 shadow-md bg-zinc-100 group shrink-0">
                        <Image
                            src={form.profilePhoto || "/assets/image/profile.png"}
                            alt="Pratinjau Foto Profil"
                            fill
                            className="object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                    </div>
                    <div>
                        <p className="text-[13px] font-extrabold text-zinc-700 leading-tight">Foto Profil Toko</p>
                        <p className="text-[11px] font-medium text-zinc-500 mt-1">Gunakan foto bertema profesional untuk kepercayaan mitra JITU.</p>
                    </div>
                </div>

                <div className="relative group">
                    <input
                        id="profilePhoto"
                        type="file"
                        accept="image/*"
                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                        onChange={handlePhotoChange}
                    />
                    <div className="bg-zinc-50 border-2 border-dashed border-zinc-200 group-hover:bg-zinc-100 group-hover:border-amber-400 transition-all rounded-2xl py-6 flex flex-col items-center justify-center text-center px-4">
                        <svg className="w-6 h-6 text-zinc-300 group-hover:text-amber-500 mb-2 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        <p className="text-[12px] font-bold text-zinc-500">Klik untuk Ganti Foto Profil</p>
                    </div>
                </div>
            </div>
          </div>

          {/* Group 4: Sinkronisasi Data JITU */}
          <div className="bg-zinc-900 rounded-[2rem] p-6 shadow-xl shadow-zinc-200/50 relative overflow-hidden text-white group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-sky-500/10 rounded-full -mr-16 -mt-16 blur-2xl" />
            
            <div className="flex items-start justify-between gap-3 relative z-10">
              <div>
                <h3 className="text-[16px] font-black tracking-tight leading-none mb-1">Awan Sinkronisasi JITU</h3>
                <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">Pencadangan Data Otomatis</p>
              </div>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-sky-500 text-white font-black tracking-tighter">LIVE MODE</span>
            </div>

            <div className="mt-6 space-y-2 relative z-10">
              {syncSummary.map((item) => (
                <div key={item.key} className="flex items-center justify-between text-[12px] bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 transition-all hover:bg-white/10">
                  <div className="flex flex-col">
                    <span className="text-white font-bold">{item.label}</span>
                    <span className="text-[10px] text-zinc-500 font-medium">Kunci: {item.key}</span>
                  </div>
                  <div className={`px-2 py-1 rounded-lg text-[11px] font-black ${item.hasData ? "bg-emerald-500/20 text-emerald-400" : "bg-zinc-800 text-zinc-600"}`}>
                    {item.count} BARIS
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={handleSync}
              className="mt-5 w-full bg-white hover:bg-zinc-100 active:scale-95 transition-all rounded-2xl py-4 text-[13px] font-black text-zinc-900 shadow-lg shadow-black/20"
            >
              Sinkronkan Komponen Sekarang
            </button>

            {lastSyncedAt && (
              <div className="flex items-center justify-center gap-1.5 mt-4 opacity-50">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-[10px] font-bold uppercase tracking-wider">
                    Terakhir: {new Date(lastSyncedAt).toLocaleString("id-ID", { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                  </p>
              </div>
            )}

            {syncStatus && (
              <div className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 p-3 rounded-xl mt-4 leading-relaxed tracking-tight">
                {syncStatus}
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="pt-2">
            <button
                type="submit"
                className="w-full bg-amber-500 hover:bg-amber-400 active:scale-95 transition-all text-zinc-900 rounded-2xl py-4 text-[14px] font-black shadow-lg shadow-amber-500/20"
            >
                Simpan Konfigurasi Aplikasi
            </button>

            {saved && (
                <div className="mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
                    <div className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm shrink-0">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <p className="text-[13px] font-extrabold text-emerald-800">Seluruh konfigurasi berhasil disimpan ke sistem lokal.</p>
                    </div>
                </div>
            )}
          </div>
        </form>
      </div>

      <NavBot />
    </main>
  );
}
