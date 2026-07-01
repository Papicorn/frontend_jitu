"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { ambilSemuaTitipan, ambilTokoById, TitipanEntry } from "@/lib/konsinyasiStorage";

export default function ConsigneeProduct() {
  const [titipan, setTitipan] = useState<TitipanEntry[]>([]);

  useEffect(() => {
    setTitipan(ambilSemuaTitipan().filter((t) => t.status === "aktif"));
  }, []);

  const cards = useMemo(() => titipan.slice(0, 4), [titipan]);

  if (!cards.length) {
    return (
      <div id="tutorial-consignee" className="w-full">
        <div className="flex items-center justify-between mb-4 px-1">
          <h3 className="text-[16px] font-black text-zinc-900 tracking-tight">Titipan Aktif</h3>
          <span className="text-[10px] font-black text-zinc-400 uppercase tracking-widest bg-zinc-100 px-2.5 py-1 rounded-full border border-zinc-200/20">0 Toko</span>
        </div>
        <div className="bg-white rounded-[2rem] p-6 shadow-[0_15px_40px_rgba(0,0,0,0.03)] border border-zinc-100 text-center flex flex-col items-center justify-center py-10">
          <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center mb-3 border border-zinc-100">
            <span className="text-xl">🏪</span>
          </div>
          <p className="text-[13px] font-extrabold text-zinc-800">Belum Ada Titipan Aktif</p>
          <p className="text-[11px] text-zinc-400 mt-1 max-w-[200px]">Titipan produk konsinyasi Anda ke toko akan muncul di sini.</p>
        </div>
      </div>
    );
  }

  return (
    <div id="tutorial-consignee" className="w-full">
      <div className="flex items-center justify-between mb-4 px-1">
        <h3 className="text-[16px] font-black text-zinc-900 tracking-tight">Titipan Aktif</h3>
        <span className="text-[10px] font-black text-blue-500 bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-widest border border-blue-200/20">{cards.length} Toko</span>
      </div>
      
      <div className="bg-white rounded-[2rem] p-6 shadow-[0_15px_40px_rgba(0,0,0,0.03)] border border-zinc-100 flex flex-col gap-5">
        {cards.map((item, idx) => {
          const toko = ambilTokoById(item.storeId);
          return (
            <div key={item.id} className={`flex items-start gap-4 group active:scale-[0.98] transition-transform cursor-pointer ${idx !== 0 ? 'pt-5 border-t border-zinc-100' : ''}`}>
              {/* Image Cover */}
              <div className="relative w-16 h-20 shrink-0">
                <Image
                  src="/assets/image/ubi-ungu.jpg"
                  className="object-cover rounded-2xl shadow-sm border border-zinc-100"
                  alt={item.produkNama}
                  fill
                />
                <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-[#10B981] text-white text-[8px] font-black rounded shadow-sm uppercase tracking-widest border border-emerald-400">
                  {item.status}
                </div>
              </div>

              {/* Details */}
              <div className="flex flex-col flex-1 h-20 py-0.5 justify-between">
                <div>
                  <h4 className="text-[14px] font-extrabold text-zinc-800 leading-tight mb-0.5 line-clamp-1">{toko?.nama_toko ?? "Tanpa Toko"}</h4>
                  <p className="text-[11px] font-semibold text-zinc-400 line-clamp-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
                    {item.produkNama}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-[8px] text-zinc-400 font-extrabold uppercase tracking-widest mb-0.5">Sisa Stok</p>
                    <p className="text-[12px] font-black text-zinc-700 leading-none">{item.stokTitip} <span className="text-[9px] font-normal text-zinc-400">pcs</span></p>
                  </div>
                  <div>
                    <p className="text-[8px] text-zinc-400 font-extrabold uppercase tracking-widest mb-0.5">Estimasi</p>
                    <p className="text-[12px] font-black text-emerald-600 leading-none">{item.estimasi}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
