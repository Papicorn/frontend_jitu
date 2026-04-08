"use client";

import { useEffect, useMemo, useState } from "react";
import { ambilSemuaTitipan, TitipanEntry } from "@/lib/konsinyasiStorage";

type PosTransaksi = {
  subtotal: number;
  created_at: string;
};

const POS_TRANSAKSI_KEY = "jitu_pos_transactions";

export default function GrafikPenjualanDashboard() {
  const [posData, setPosData] = useState<PosTransaksi[]>([]);
  const [titipanSelesai, setTitipanSelesai] = useState<TitipanEntry[]>([]);

  const loadData = () => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(POS_TRANSAKSI_KEY);
      const list = raw ? (JSON.parse(raw) as PosTransaksi[]) : [];
      setPosData(list);
    } catch (err) {
      console.error("Gagal baca transaksi POS:", err);
    }
    try {
      const titipan = ambilSemuaTitipan().filter((t) => t.status === "selesai");
      setTitipanSelesai(titipan);
    } catch (err) {
      console.error("Gagal baca titipan:", err);
    }
  };

  const [isTutorialActive, setIsTutorialActive] = useState(false);

  useEffect(() => {
    loadData();

    window.addEventListener("jitu-force-reload-pos", loadData);

    const handleTutorial = (e: any) => setIsTutorialActive(e.detail.active);
    window.addEventListener("jitu-tutorial-toggle", handleTutorial as EventListener);

    return () => {
        window.removeEventListener("jitu-force-reload-pos", loadData);
        window.removeEventListener("jitu-tutorial-toggle", handleTutorial as EventListener);
    };
  }, []);

  const perBulan = useMemo(() => {
    const agg: Record<string, { pemasukan: number; pengeluaran: number }> = {};

    posData.forEach((trx) => {
      const label = new Date(trx.created_at).toLocaleString("id-ID", { month: "short" });
      if (!agg[label]) agg[label] = { pemasukan: 0, pengeluaran: 0 };
      agg[label].pemasukan += trx.subtotal || 0;
    });

    titipanSelesai.forEach((t) => {
      const label = new Date(t.updated_at || t.created_at).toLocaleString("id-ID", { month: "short" });
      if (!agg[label]) agg[label] = { pemasukan: 0, pengeluaran: 0 };
      agg[label].pemasukan += t.netRevenue ?? 0;
      agg[label].pengeluaran += t.komisiAmount ?? 0;
    });

    return Object.entries(agg);
  }, [posData, titipanSelesai]);

  // Sembunyi total jika kosong & bukan tutorial
  if (perBulan.length === 0 && !isTutorialActive) return null;

  const monthOrder = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
  const ordered = monthOrder
    .map((label) => {
      const found = perBulan.find(([l]) => l.toLowerCase() === label.toLowerCase());
      return {
        label,
        pemasukan: found ? found[1].pemasukan : 0,
        pengeluaran: found ? found[1].pengeluaran : 0,
      };
    })
    .filter((item) => item.pemasukan > 0 || item.pengeluaran > 0);

  const max = Math.max(
    ...ordered.map((v) => Math.max(v.pemasukan, v.pengeluaran)),
    1
  );

  const chartWidth = 320;
  const chartHeight = 200;
  const paddingLeft = 60;
  const paddingBottom = 32;
  const barAreaWidth = chartWidth - paddingLeft - 20;
  const barWidth = ordered.length
    ? Math.max(18, Math.min(32, (barAreaWidth / ordered.length) * 0.45))
    : 20;
  const ticks = 5;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => Math.round((max / ticks) * i));

  return (
    <div id="tutorial-grafik" className="w-full mt-2">
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="text-[17px] font-black text-zinc-900 tracking-tight">Grafik Penjualan</h3>
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-100/50 rounded-full border border-zinc-200/50">
          <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
          <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Grup Bulanan</span>
        </div>
      </div>
      <div className="bg-white rounded-[2.5rem] shadow-[0_15px_40px_rgba(0,0,0,0.03)] border border-zinc-100 p-6 pt-8 group">
        {ordered.length === 0 ? (
          <div className="py-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-zinc-50 rounded-2xl flex items-center justify-center mb-4 border border-zinc-100">
              <span className="text-2xl">📊</span>
            </div>
            <span className="text-sm font-black text-zinc-900">Data Tidak Ditemukan</span>
            <span className="text-xs text-zinc-400 mt-1 px-10">Grafik akan muncul otomatis setelah Anda melakukan transaksi pertama.</span>
          </div>
        ) : (
          <>
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full overflow-visible">
              {tickValues.map((val, idx) => {
                const y = chartHeight - paddingBottom - (val / max) * (chartHeight - paddingBottom - 10);
                return (
                  <g key={idx}>
                    <line x1={paddingLeft} x2={chartWidth - 10} y1={y} y2={y} stroke="#f4f4f5" strokeWidth="1" strokeDasharray="4 4" />
                    <text x={paddingLeft - 10} y={y + 3} textAnchor="end" fontSize="9" fontWeight="900" fill="#a1a1aa">
                      {val >= 1000000 ? `${(val / 1000000).toFixed(1)}jt` : val.toLocaleString("id-ID")}
                    </text>
                  </g>
                );
              })}

              {ordered.map((item, idx) => {
                const slot = barAreaWidth / ordered.length;
                const x = paddingLeft + idx * slot + (slot - barWidth * 2 - 8) / 2;
                const areaHeight = chartHeight - paddingBottom - 10;
                const hPemasukan = (item.pemasukan / max) * areaHeight;
                const hPengeluaran = (item.pengeluaran / max) * areaHeight;

                return (
                  <g key={item.label} className="group/bar">
                    <rect
                      x={x}
                      y={chartHeight - paddingBottom - hPemasukan}
                      width={barWidth}
                      height={hPemasukan}
                      rx="6"
                      fill="#10B981"
                      className="transition-all duration-500 group-hover/bar:brightness-110"
                    />
                    <rect
                      x={x + barWidth + 8}
                      y={chartHeight - paddingBottom - hPengeluaran}
                      width={barWidth}
                      height={hPengeluaran}
                      rx="6"
                      fill="#FBCA24"
                      className="transition-all duration-500 group-hover/bar:brightness-110"
                    />
                    <text
                      x={x + barWidth + 4}
                      y={chartHeight - paddingBottom + 16}
                      textAnchor="middle"
                      fontSize="10"
                      fontWeight="900"
                      fill="#a1a1aa"
                      className="uppercase tracking-widest"
                    >
                      {item.label}
                    </text>
                  </g>
                );
              })}
            </svg>
            <div className="flex items-center justify-center gap-6 mt-6 pt-2 border-t border-zinc-50">
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]" />
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Inflow</span>
              </span>
              <span className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,202,36,0.4)]" />
                <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest">Outflow</span>
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
