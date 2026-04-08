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
        <p className="text-lg font-bold text-zinc-700 mb-1">Titipan Anda</p>
        <div className="bg-white rounded-lg py-4 px-3 shadow-sm text-sm text-zinc-500 text-center">
          Belum ada titipan aktif.
        </div>
      </div>
    );
  }

  return (
    <div id="tutorial-consignee" className="w-full mt-2">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-[15px] font-extrabold text-zinc-800 tracking-tight">Titipan Aktif</h3>
        <span className="text-[11px] font-semibold text-blue-500 bg-blue-50 px-2.5 py-1 rounded-full">{cards.length} Toko</span>
      </div>
      <div className="grid grid-cols-1 gap-3">
        {cards.map((item) => {
          const toko = ambilTokoById(item.storeId);
          return (
            <div key={item.id} className="bg-white rounded-2xl p-3 shadow-sm shadow-zinc-200/50 border border-zinc-100 relative group active:scale-[0.98] transition-transform cursor-pointer">
              <div className="flex items-start gap-3">
                {/* Image Cover */}
                <div className="relative w-20 h-24 shrink-0">
                  <Image
                    src="/assets/image/ubi-ungu.jpg"
                    className="object-cover rounded-xl shadow-sm border border-zinc-100"
                    alt={item.produkNama}
                    fill
                  />
                  <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 bg-[#10B981] text-white text-[9px] font-bold rounded shadow-sm uppercase tracking-wider border border-emerald-400">
                    {item.status}
                  </div>
                </div>

                {/* Details */}
                <div className="flex flex-col flex-1 h-24 py-0.5">
                  <h4 className="text-[14px] font-bold text-zinc-800 leading-tight mb-0.5 line-clamp-1">{toko?.nama_toko ?? "Tanpa Toko"}</h4>
                  <p className="text-[11px] font-medium text-zinc-500 mb-2 line-clamp-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-amber-400 rounded-full"></span>
                    {item.produkNama}
                  </p>

                  <div className="mt-auto grid grid-cols-2 gap-2">
                    <div>
                      <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider mb-0.5">Sisa Stok</p>
                      <p className="text-[13px] font-extrabold text-zinc-700 leading-none">{item.stokTitip} <span className="text-[9px] font-normal text-zinc-500">pcs</span></p>
                    </div>
                    <div>
                      <p className="text-[9px] text-zinc-400 font-bold uppercase tracking-wider mb-0.5">Estimasi</p>
                      <p className="text-[13px] font-extrabold text-emerald-600 leading-none">{item.estimasi}</p>
                    </div>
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
