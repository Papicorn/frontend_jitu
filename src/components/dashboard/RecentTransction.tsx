"use client";

import React, { useEffect, useMemo, useState } from "react";
import { ambilSemuaTitipan, TitipanEntry } from "@/lib/konsinyasiStorage";

type PosTransaksi = {
  id: number;
  items: { qty: number }[];
  subtotal: number;
  totalItems: number;
  created_at: string;
};

const POS_TRANSAKSI_KEY = "jitu_pos_transactions";
const formatRupiah = (n: number) => `Rp${Number(n || 0).toLocaleString("id-ID")}`;

export default function RecentTransaction() {
  const [dataHariIni, setDataHariIni] = useState<PosTransaksi[]>([]);
  const [titipanHariIni, setTitipanHariIni] = useState<TitipanEntry[]>([]);
  const [formattedDate, setFormattedDate] = useState("");

  const loadData = () => {
    if (typeof window === "undefined") return;
    const now = new Date();
    const isToday = (dateStr: string) => {
        const t = new Date(dateStr);
        return t.getFullYear() === now.getFullYear() &&
               t.getMonth() === now.getMonth() &&
               t.getDate() === now.getDate();
    };

    try {
      const raw = window.localStorage.getItem(POS_TRANSAKSI_KEY);
      const list = raw ? (JSON.parse(raw) as PosTransaksi[]) : [];
      setDataHariIni(list.filter(trx => isToday(trx.created_at)));
    } catch (err) {
      console.error("Gagal baca transaksi POS:", err);
    }

    try {
      const allTitipan = ambilSemuaTitipan();
      setTitipanHariIni(allTitipan.filter(t => t.status === "selesai" && isToday(t.updated_at || "")));
    } catch (err) {
      console.error("Gagal baca titipan:", err);
    }
  };

  useEffect(() => {
    loadData();
    setFormattedDate(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }));
    window.addEventListener("jitu-force-reload-pos", loadData);
    return () => window.removeEventListener("jitu-force-reload-pos", loadData);
  }, []);

  const ringkasan = useMemo(() => {
    const posGross = dataHariIni.reduce((sum: number, trx: PosTransaksi) => sum + (trx.subtotal || 0), 0);
    const posQty = dataHariIni.reduce((sum: number, trx: PosTransaksi) => sum + (trx.totalItems || 0), 0);
    
    const konGross = titipanHariIni.reduce((sum: number, t: TitipanEntry) => sum + (t.grossRevenue || 0), 0);
    const konNet = titipanHariIni.reduce((sum: number, t: TitipanEntry) => sum + (t.netRevenue || 0), 0);
    const konQty = titipanHariIni.reduce((sum: number, t: TitipanEntry) => sum + (t.soldQuantity || 0), 0);

    return { 
        omsetKotor: posGross + konGross,
        labaBersih: posGross + konNet,
        produkTerjual: posQty + konQty
    };
  }, [dataHariIni, titipanHariIni]);

  return (
    <div id="tutorial-recent" className="w-full relative mx-auto">
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="text-[16px] font-black text-zinc-900 tracking-tight">Performa Hari Ini</h3>
        <span className="text-[10px] font-black text-amber-600 bg-amber-100/50 px-3 py-1.5 rounded-full uppercase tracking-widest border border-amber-200/30">
          {formattedDate || "..."}
        </span>
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-1 gap-4">
        {/* Widget Laba Bersih */}
        <div id="tutorial-recent" className="bg-white rounded-[2rem] p-6 shadow-[0_15px_40px_rgba(0,0,0,0.03)] border border-zinc-100 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-blue-500/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-4">
               <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(59,130,246,0.5)]"></div>
               <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">Laba Bersih</span>
            </div>
            <div>
              <p className="text-zinc-900 font-black text-xl tracking-tighter leading-none mb-1">
                {formatRupiah(ringkasan.labaBersih).replace("Rp", "")}
              </p>
              <span className="text-[9px] font-bold text-zinc-400 group-hover:text-blue-500 transition-colors uppercase tracking-tighter">
                Omset: {formatRupiah(ringkasan.omsetKotor)}
              </span>
            </div>
          </div>
        </div>

        {/* Widget Produk Terjual */}
        <div className="bg-white rounded-[2rem] p-6 shadow-[0_15px_40px_rgba(0,0,0,0.03)] border border-zinc-100 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-20 h-20 bg-emerald-500/5 rounded-full blur-xl group-hover:scale-150 transition-transform duration-700"></div>
          <div className="relative z-10 flex flex-col h-full">
            <div className="flex items-center gap-2 mb-4">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.5)]"></div>
                <span className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">Terjual</span>
            </div>
            <div>
              <p className="text-zinc-900 font-black text-2xl tracking-tighter leading-none mb-1">
                {ringkasan.produkTerjual}
              </p>
              <span className="text-[10px] font-bold text-zinc-400 group-hover:text-emerald-500 transition-colors uppercase tracking-widest">Item Produk</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}