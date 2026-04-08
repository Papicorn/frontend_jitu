"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useAutoSync } from "@/lib/syncEngine";
import {
  ambilSemuaToko,
  ambilSemuaTitipan,
  KonsinyasiStore,
  TitipanEntry,
} from "@/lib/konsinyasiStorage";

type StoreWithStats = {
  store: KonsinyasiStore;
  totalTitipan: number;
  activeTitipan: number;
};

export default function ProdukTokoKon() {
  const { status } = useAutoSync(true);
  const [stores, setStores] = useState<KonsinyasiStore[]>([]);
  const [titipanList, setTitipanList] = useState<TitipanEntry[]>([]);

  const loadAllData = () => {
    setStores(ambilSemuaToko());
    setTitipanList(ambilSemuaTitipan());
  };

  useEffect(() => {
    loadAllData();

    // Listener untuk menangkap sinyal sinkronisasi selesai
    const handleSync = () => loadAllData();
    window.addEventListener("jitu-force-reload-pos", handleSync);
    return () => window.removeEventListener("jitu-force-reload-pos", handleSync);
  }, []);

  const data: StoreWithStats[] = useMemo(() => {
    if (!stores.length) return [];
    return stores.map((store) => {
      const titipanPerStore = titipanList.filter((item) => item.storeId === store.id);
      const active = titipanPerStore.filter((item) => item.status === "aktif").length;
      return {
        store,
        totalTitipan: titipanPerStore.length,
        activeTitipan: active,
      };
    });
  }, [stores, titipanList]);

  if (!stores.length) {
    return (
      <div className="w-full mt-2">
        <div className="bg-amber-50 text-amber-700 text-[12px] font-semibold p-3.5 rounded-2xl mb-3 flex items-start gap-2 border border-amber-200/50 shadow-sm leading-tight">
          <span className="text-base leading-none mt-0.5">💡</span>
          Belum ada bengkel/toko rekanan konsinyasi. Silakan tambah bengkel terlebih dahulu!
        </div>
      </div>
    );
  }

  return (
    <div className="w-full mt-2">
      <div className="grid grid-cols-1 gap-3 pb-8">
        {data.map(({ store, totalTitipan, activeTitipan }) => (
          <Link key={store.id} href={`/produk/konsinyasi/toko?id=${store.id}`} className="group relative block active:scale-[0.98] transition-transform duration-200">
            <div className="bg-white p-3.5 rounded-2xl shadow-sm shadow-zinc-200/50 border border-zinc-100 flex items-center gap-4 hover:shadow-md hover:border-amber-100 transition-all">
              {/* Icon Container */}
              <div className="flex-shrink-0 w-14 h-14 bg-gradient-to-br from-amber-50/50 to-amber-100/50 rounded-2xl flex items-center justify-center border border-amber-100/50">
                <div className="w-7 h-7 relative opacity-80">
                  <Image src="/assets/image/shop.svg" alt="toko konsinyasi" fill className="object-contain" />
                </div>
              </div>

              {/* Data Detail */}
              <div className="flex-1 min-w-0 py-0.5">
                <h3 className="font-extrabold text-[15px] text-zinc-800 tracking-tight leading-none mb-1.5 truncate">
                  {store.nama_toko}
                </h3>
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center text-[11px] text-zinc-500 font-medium leading-none">
                    <span className="w-3.5 inline-block text-center mr-1 opacity-70">📦</span> 
                    {totalTitipan} Produk terdaftar
                  </div>
                  <div className="flex items-center text-[10px] font-bold uppercase tracking-wider leading-none">
                    {activeTitipan > 0 ? (
                        <>
                            <span className="relative flex h-2 w-2 mr-1.5 shrink-0">
                              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                            </span>
                            <span className="text-emerald-600">Ada Stok Titipan</span>
                        </>
                    ) : (
                        <>
                            <span className="relative flex h-2 w-2 mr-1.5 shrink-0">
                              <span className="relative inline-flex rounded-full h-2 w-2 bg-zinc-300"></span>
                            </span>
                            <span className="text-zinc-500">Rak Kosong</span>
                        </>
                    )}
                  </div>
                </div>
              </div>

              {/* Arrow */}
              <div className="w-5 h-5 text-zinc-300 ml-1 group-hover:text-amber-500 group-hover:translate-x-1 active:scale-95 transition-all shrink-0">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
                </svg>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
