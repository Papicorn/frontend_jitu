"use client";

import { useEffect, useState, useMemo } from "react";
import { ambilSemuaTitipan, TitipanEntry } from "@/lib/konsinyasiStorage";

const POS_TRANSAKSI_KEY = "jitu_pos_transactions";

type ProductSales = {
    id: string | number;
    name: string;
    totalQty: number;
    type: 'POS' | 'KONSIN' | 'GABUNGAN';
};

export default function TopProducts() {
    const [posTrx, setPosTrx] = useState<any[]>([]);
    const [titipanSelesai, setTitipanSelesai] = useState<TitipanEntry[]>([]);

    const loadData = () => {
        if (typeof window === "undefined") return;
        
        // Load POS Transactions    
        try {
            const raw = window.localStorage.getItem(POS_TRANSAKSI_KEY);
            setPosTrx(raw ? JSON.parse(raw) : []);
        } catch (e) { console.error(e); }

        // Load Consignments
        setTitipanSelesai(ambilSemuaTitipan().filter(t => t.status === "selesai"));
    };

    useEffect(() => {
        loadData();
        window.addEventListener("jitu-force-reload-pos", loadData);
        return () => window.removeEventListener("jitu-force-reload-pos", loadData);
    }, []);

    const topThree = useMemo(() => {
        const stats: Record<string, { name: string, qty: number }> = {};

        // 1. Process POS Transactions
        posTrx.forEach(trx => {
            if (!trx.items) return;
            trx.items.forEach((item: any) => {
                const key = item.product_code || String(item.id || item.produkId);
                if (!stats[key]) stats[key] = { name: item.nama_produk || 'Produk', qty: 0 };
                stats[key].qty += Number(item.qty || 0);
            });
        });

        // 2. Process Consignments
        titipanSelesai.forEach(t => {
            const key = t.product_code || String(t.produkId || t.id);
            if (!stats[key]) stats[key] = { name: t.produkNama, qty: 0 };
            stats[key].qty += Number(t.soldQuantity || 0);
        });

        // Convert to array and sort
        const sorted = Object.entries(stats)
            .map(([id, val]) => ({ id, name: val.name, totalQty: val.qty }))
            .sort((a, b) => b.totalQty - a.totalQty)
            .slice(0, 3);

        return sorted;
    }, [posTrx, titipanSelesai]);

    if (topThree.length === 0) return null;

    const medals = ['🥇', '🥈', '🥉'];
    const colors = ['text-amber-500', 'text-zinc-400', 'text-amber-700'];

    return (
        <div id="tutorial-top-products" className="w-full">
            <div className="flex items-center justify-between mb-4 px-1">
                <h3 className="text-[16px] font-black text-zinc-900 tracking-tight flex items-center gap-2">
                   Produk Terlaris
                </h3>
                <span className="text-[10px] font-black text-amber-600 bg-amber-50 px-2.5 py-1 rounded-full uppercase tracking-widest border border-amber-200/20">Total Akumulasi</span>
            </div>

            <div className="bg-white rounded-[2rem] p-6 shadow-[0_15px_40px_rgba(0,0,0,0.03)] border border-zinc-100 flex flex-col gap-5">
                {topThree.map((product, i) => (
                    <div key={product.id} className="flex items-center justify-between group transition-all">
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 rounded-2xl bg-zinc-50 flex items-center justify-center text-xl border border-zinc-100 group-hover:scale-110 transition-transform`}>
                                {medals[i]}
                            </div>
                            <div className="flex flex-col">
                                <p className="text-[13.5px] font-extrabold text-zinc-800 leading-none mb-1 group-hover:text-amber-600 transition-colors">
                                    {product.name}
                                </p>
                                <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-widest leading-none">
                                    {product.totalQty} Items Laku
                                </span>
                            </div>
                        </div>
                        
                        <div className="flex flex-col items-end">
                            <div className={`h-1.5 w-16 bg-zinc-100 rounded-full overflow-hidden`}>
                                <div 
                                    className={`h-full ${i === 0 ? 'bg-amber-400' : 'bg-zinc-300' }`} 
                                    style={{ width: `${(product.totalQty / topThree[0].totalQty) * 100}%` }}
                                ></div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}
