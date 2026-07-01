"use client";

import { useEffect, useState, useMemo, ReactNode } from "react";
import { ambilSemuaTitipan, TitipanEntry, ambilTokoById } from "@/lib/konsinyasiStorage";

const POS_STORAGE_KEY = "jitu_products";

export default function BusinessAlerts() {
    const [posProducts, setPosProducts] = useState<any[]>([]);
    const [titipan, setTitipan] = useState<TitipanEntry[]>([]);
    const [isTutorialActive, setIsTutorialActive] = useState(false);

    const loadData = () => {
        if (typeof window === "undefined") return;

        // Load POS Products
        try {
            const raw = window.localStorage.getItem(POS_STORAGE_KEY);
            setPosProducts(raw ? JSON.parse(raw) : []);
        } catch (e) { console.error(e); }

        // Load Consignments
        setTitipan(ambilSemuaTitipan().filter(t => t.status === "aktif"));
    };

    useEffect(() => {
        loadData();
        window.addEventListener("jitu-force-reload-pos", loadData);
        
        // Listen for tutorial status
        const handleTutorial = (e: any) => setIsTutorialActive(e.detail.active);
        window.addEventListener("jitu-tutorial-toggle", handleTutorial as EventListener);
        
        return () => {
            window.removeEventListener("jitu-force-reload-pos", loadData);
            window.removeEventListener("jitu-tutorial-toggle", handleTutorial as EventListener);
        };
    }, []);

    const alerts = useMemo(() => {
        const list: { type: 'stock' | 'due', title: string, desc: ReactNode, badge?: string }[] = [];

        // 1. Check Low Stock POS
        posProducts.forEach(p => {
            if (p.stok != null && p.stok < 5) {
                list.push({
                    type: 'stock',
                    title: `Stok Induk Tipis: ${p.nama_produk}`,
                    desc: (
                        <>
                            Sisa tinggal <b>{p.stok} {p.satuan || 'pcs'}</b>. Segera restok!
                        </>
                    ),
                    badge: 'Stok'
                });
            }
        });

        // 2. Check Due Dates (Estimasi)
        const todayStr = new Date().toISOString().split('T')[0];
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const tomorrowStr = tomorrow.toISOString().split('T')[0];

        titipan.forEach(t => {
            if (t.estimasi === todayStr || t.estimasi === tomorrowStr) {
                const toko = ambilTokoById(t.storeId);
                const isToday = t.estimasi === todayStr;
                list.push({
                    type: 'due',
                    title: isToday ? `⚠️ Hari ini Jatuh Tempo!` : `⏰ Besok Waktunya Cek`,
                    desc: (
                        <>
                            Kunjungi <b>{toko?.nama_toko || 'Toko'}</b> untuk cek <b>{t.produkNama}</b>.
                        </>
                    ),
                    badge: isToday ? 'Hari Ini' : 'Besok'
                });
            }
        });

        return list;
    }, [posProducts, titipan]);

    if (alerts.length === 0 && !isTutorialActive) return null;

    return (
        <div id="tutorial-alerts" className="w-full animate-in fade-in slide-in-from-top-4 duration-500">
            <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="text-[16px] font-black text-zinc-900 tracking-tight flex items-center gap-2">
                    <span className="flex h-2 w-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_8px_rgba(239,68,68,0.5)]"></span>
                    Pemberitahuan Bisnis
                </h3>
                <span className="text-[10px] font-black text-red-500 bg-red-50 px-2.5 py-1 rounded-full uppercase tracking-widest border border-red-200/20">{alerts.length} Tindakan</span>
            </div>

            <div className="flex flex-col gap-3">
                {alerts.length === 0 ? (
                    <div className="bg-white rounded-[2rem] p-6 shadow-[0_15px_40px_rgba(0,0,0,0.03)] border border-zinc-100 text-center flex flex-col items-center justify-center py-10">
                         <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center mb-3 border border-zinc-100">
                             <span className="text-xl">✅</span>
                         </div>
                         <p className="text-[13px] font-extrabold text-zinc-800">Semua Masih Aman!</p>
                         <p className="text-[11px] text-zinc-400 mt-1 max-w-[200px]">Peringatan stok dan jatuh tempo akan muncul otomatis di sini.</p>
                         <span className="mt-3 text-[8px] font-bold text-amber-500 uppercase tracking-widest bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/20">Preview Tutorial</span>
                    </div>
                ) : (
                    alerts.map((alert, i) => (
                        <div key={i} className={`relative overflow-hidden p-4 rounded-2xl border ${alert.type === 'stock' ? 'bg-amber-50/50 border-amber-100' : 'bg-rose-50/50 border-rose-100'} shadow-sm`}>
                            <div className="flex items-start justify-between gap-3 relative z-10">
                                <div className="flex flex-col gap-0.5">
                                    <div className="flex items-center gap-2">
                                        <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase tracking-widest ${alert.type === 'stock' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'}`}>
                                            {alert.badge}
                                        </span>
                                        <p className="font-extrabold text-[13px] text-zinc-800 leading-none">{alert.title}</p>
                                    </div>
                                    <p className="text-[11.5px] text-zinc-500 font-medium leading-relaxed mt-1">
                                        {alert.desc}
                                    </p>
                                </div>
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${alert.type === 'stock' ? 'bg-amber-100 text-amber-600' : 'bg-rose-100 text-rose-600'}`}>
                                    {alert.type === 'stock' ? '📦' : '🏪'}
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
