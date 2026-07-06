"use client";

import NavtopDashboard from "@/components/dashboard/NavtopDashboard";
import NavBot from "@/components/partials/NavBot";
import ButtonNavigation from "@/components/profile/ButtonNavigation";
import { useEffect, useState } from "react";
import { CONFIG } from "@/lib/config";
import Link from "next/link";

const BACKEND_URL = `${CONFIG.API_URL}/api`;

type ProfileData = {
    full_name: string;
    expires_at: string | null;
    is_loading: boolean;
};

export default function ProfilePage() {
    const [profile, setProfile] = useState<ProfileData>({
        full_name: "-",
        expires_at: null,
        is_loading: true
    });

    useEffect(() => {
        const fetchProfile = async () => {
            const deviceId = localStorage.getItem("jitu_device_id");
            if (!deviceId) return;

            try {
                const resp = await fetch(`${BACKEND_URL}/verify-activation`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ device_id: deviceId })
                });
                const data = await resp.json();
                if (data.success) {
                    setProfile({
                        full_name: data.full_name,
                        expires_at: data.expires_at,
                        is_loading: false
                    });
                }
            } catch (err) {
                console.error("Failed to fetch profile", err);
                setProfile(prev => ({ ...prev, is_loading: false }));
            }
        };

        fetchProfile();
    }, []);

    const formatExpiryDate = (isoString: string | null) => {
        if (!isoString) return "-";
        return new Date(isoString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    return (
        <main className="min-h-dvh bg-[#F4F7FE] relative flex flex-col pb-6">
            <NavtopDashboard title="Pengaturan Akun" showBackButton={true} backUrl="/dashboard" />

            <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-4 space-y-6 md:gap-6 md:space-y-0 md:pt-6">
                {/* User Card - Subtle Premium Glassmorphism */}
                <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] p-6 shadow-sm shadow-zinc-200/50 flex items-center gap-5 relative overflow-hidden border border-white/60 group active:scale-[0.98] transition-all duration-300">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-100/50 rounded-full -mr-16 -mt-16 blur-3xl opacity-60" />
                    
                    <div className="w-16 h-16 bg-gradient-to-br from-zinc-50 to-zinc-100 border border-zinc-200/60 rounded-2xl flex items-center justify-center text-zinc-900 font-extrabold text-2xl shadow-inner shrink-0 relative z-10">
                        <span className="bg-gradient-to-br from-amber-500 to-amber-600 bg-clip-text text-transparent">
                            {profile.full_name[0]}
                        </span>
                    </div>
                    
                    <div className="relative z-10 flex-1">
                        <h2 className="font-extrabold text-zinc-800 text-[18px] tracking-tight leading-tight">{profile.full_name}</h2>
                        <div className="flex items-center gap-2 mt-1">
                            <span className="w-2 h-2 rounded-full bg-emerald-400" />
                            <p className="text-[11px] font-bold text-zinc-500 uppercase tracking-widest leading-none">Mitra POS JITU</p>
                        </div>
                    </div>

                    <div className="w-10 h-10 rounded-full border border-zinc-100 bg-zinc-50/50 flex items-center justify-center text-zinc-400 relative z-10 group-hover:bg-zinc-100 transition-colors">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                        </svg>
                    </div>
                </div>

                <div className="space-y-6">
                    <ButtonNavigation />

                    {/* Premium Subscription Card */}
                    <div className="rounded-[2rem] border border-amber-200/60 bg-gradient-to-br from-white via-amber-50/20 to-amber-100/30 shadow-lg shadow-amber-200/20 px-6 py-6 overflow-hidden relative">
                        <div className="absolute top-0 right-0 px-4 py-1.5 bg-emerald-500 text-white text-[10px] font-black tracking-widest uppercase rounded-bl-2xl">
                            Status: Aktif
                        </div>

                        <div className="space-y-4">
                            <div>
                                <p className="text-[18px] font-black tracking-tight text-zinc-900">Layanan Professional</p>
                                <p className="text-[12px] font-medium text-zinc-500 mt-0.5">Akses penuh ke semua fitur eksklusif JITU untuk mengembangkan bisnis anda.</p>
                            </div>

                            <div className="rounded-2xl border border-amber-200/50 bg-white/60 backdrop-blur-sm p-4">
                                <p className="text-[10px] font-black uppercase tracking-widest text-amber-600 mb-1">Masa Aktif Hingga</p>
                                <p className="text-[15px] font-bold text-zinc-800">
                                    {profile.is_loading ? "Memverifikasi..." : formatExpiryDate(profile.expires_at)}
                                </p>
                            </div>

                            <div className="space-y-2.5">
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                                        <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <p className="text-[12px] font-semibold text-zinc-600">Pencatatan Transaksi Tanpa Batasan</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                                        <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <p className="text-[12px] font-semibold text-zinc-600">Laporan Keuangan & Stok Otomatis</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                                        <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <p className="text-[12px] font-semibold text-zinc-600">Analisis Bisnis Dengan Teknologi AI</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                                        <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={4}>
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                        </svg>
                                    </div>
                                    <p className="text-[12px] font-semibold text-zinc-600">2 Akses Perangkat Berjalan</p>
                                </div>
                            </div>

                            <Link href="https://wa.me/6289526203654" target="_blank" className="block pt-2">
                                <div className="bg-zinc-900 hover:bg-zinc-800 active:scale-95 transition-all shadow-md shadow-zinc-900/10 rounded-2xl px-5 py-3.5 text-white text-center text-[13px] font-black tracking-wide">
                                    Perpanjang Masa Aktif
                                </div>
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            <NavBot />
        </main>
    )
}
