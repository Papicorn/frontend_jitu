"use client";

import { ChangeEvent, FormEvent, useEffect, useState } from "react";
import Image from "next/image";
import { useAutoSync } from "@/lib/syncEngine";

interface Produk {
  id: number;
  nama_produk: string;
  deskripsi?: string;
  kategori?: string;
  satuan?: string;
  harga_modal?: number;
  harga_jual: number;
  stok: number;
  gambar_base64?: string | null;
}

const STORAGE_KEY = "jitu_products";

export default function ProdukProdukPOS() {
  const [produkList, setProdukList] = useState<Produk[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Produk | null>(null);
  const [formState, setFormState] = useState<Produk | null>(null);

  const formatCurrency = (value: number) =>
  `Rp${Number(value || 0).toLocaleString("id-ID")}`;

  const loadProduk = () => {
    if (typeof window === "undefined") return;
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setProdukList([]);
        return;
      }
      setProdukList(JSON.parse(raw));
    } catch (e) {
      console.error("Gagal membaca localStorage:", e);
    }
  };

  useEffect(() => {
    loadProduk();

    // Listen to sync events from syncEngine
    window.addEventListener("jitu-force-reload-pos", loadProduk);
    return () => {
      window.removeEventListener("jitu-force-reload-pos", loadProduk);
    };
  }, []);

  const handleCardClick = (produk: Produk) => {
    setSelectedProduct(produk);
    setFormState({ ...produk });
  };

  const closeModal = () => {
    setSelectedProduct(null);
    setFormState(null);
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    if (!formState) return;
    const { name, value } = e.target;
    setFormState({
      ...formState,
      [name]:
        name === "harga_jual" ||
        name === "harga_modal" ||
        name === "stok"
          ? Number(value)
          : value,
    });
  };

  const { forcePush } = useAutoSync(false);

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!formState) return;
    const updatedList = produkList.map((item) =>
      item.id === formState.id ? { ...item, ...formState, updated_at: new Date().toISOString() } : item
    );
    setProdukList(updatedList);
    if (typeof window !== "undefined") {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
    }
    closeModal();

    // --- AUTO-PUSH AFTER EDIT ---
    try {
        await forcePush();
        console.log("[SILENT-SYNC] Product updated & pushed to cloud.");
    } catch (err) {
        console.warn("[SILENT-SYNC] Product push failed:", err);
    }
  };

  const hasData = produkList.length > 0;

  return (
    <div className="w-full">
      {!hasData && (
        <div className="bg-amber-50 text-amber-700 text-[12px] font-semibold p-3.5 rounded-2xl mb-3 flex items-start gap-2 border border-amber-200/50 shadow-sm leading-tight">
          <span className="text-base leading-none mt-0.5">💡</span>
          Tambahkan produk pertama Anda agar bisa mulai transaksi penjualan melalui fitur POS!
        </div>
      )}

      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        {hasData ? (
          produkList.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => handleCardClick(p)}
              className="bg-white rounded-2xl shadow-sm shadow-zinc-200/50 border border-zinc-100/80 overflow-hidden flex flex-col text-left focus:outline-none focus:ring-4 focus:ring-amber-500/20 active:scale-95 transition-all group"
            >
              <div className="w-full relative aspect-square overflow-hidden bg-zinc-50">
                <Image
                  src={p.gambar_base64 || "/assets/image/ubi-ungu.jpg"}
                  alt={p.nama_produk}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur-md shadow-sm text-[10px] text-zinc-800 rounded px-1.5 py-0.5 font-bold border border-white/50">
                  {p.stok} <span className="text-[8px] font-semibold text-zinc-500">{p.satuan}</span>
                </div>
              </div>
              <div className="pt-2 px-2 pb-2.5 space-y-0.5 grow text-sm flex flex-col justify-between bg-gradient-to-b from-white to-zinc-50/50">
                <p className="text-zinc-700 font-bold leading-tight text-[12px] line-clamp-2">{p.nama_produk}</p>
                <p className="font-extrabold text-emerald-600 text-[13px] tracking-tight">
                  {formatCurrency(p.harga_jual)}
                </p>
              </div>
            </button>
          ))
        ) : (
          <div className="text-xs font-semibold text-center text-zinc-400 col-span-full py-12 bg-white rounded-2xl border border-zinc-200 border-dashed flex flex-col items-center justify-center gap-2">
            <span className="text-3xl opacity-50 grayscale">📦</span>
            Belum ada produk yang ditambahkan.
          </div>
        )}
      </div>

      {selectedProduct && formState && (
        <div className="fixed inset-0 bg-zinc-900/60 backdrop-blur-sm flex items-end sm:items-center justify-center z-60 p-0 sm:p-4 transition-all duration-300">
          <div className="bg-white w-full max-w-[430px] sm:rounded-3xl rounded-t-3xl pt-6 pb-8 px-6 space-y-5 text-sm shadow-2xl animate-[slideUp_0.3s_ease-out]">
            <div className="flex justify-between items-center pb-2 border-b border-zinc-100">
              <p className="font-extrabold text-lg text-zinc-800 tracking-tight">Detail Produk</p>
              <button
                type="button"
                onClick={closeModal}
                className="w-8 h-8 flex items-center justify-center bg-zinc-100 hover:bg-zinc-200 text-zinc-500 rounded-full transition-colors font-bold"
              >
                ✕
              </button>
            </div>

            <div className="flex gap-4 items-center bg-zinc-50 p-3 rounded-2xl border border-zinc-100/80">
              <div className="w-[4.5rem] h-[4.5rem] relative rounded-xl overflow-hidden bg-white shadow-sm border border-zinc-200/50 shrink-0">
                <Image
                  src={selectedProduct.gambar_base64 || "/assets/image/ubi-ungu.jpg"}
                  alt={selectedProduct.nama_produk}
                  fill
                  className="object-cover"
                />
              </div>
              <div className="text-xs text-zinc-500 space-y-1">
                <p className="font-extrabold text-sm text-zinc-800 leading-tight border-b border-zinc-200 pb-1 mb-1">{selectedProduct.nama_produk}</p>
                <div className="grid grid-cols-2 gap-x-4 gap-y-1">
                    <p><span className="font-medium">Kategori:</span> <span className="text-zinc-700 font-semibold">{selectedProduct.kategori || "-"}</span></p>
                    <p><span className="font-medium">Satuan:</span> <span className="text-zinc-700 font-semibold">{selectedProduct.satuan || "-"}</span></p>
                </div>
              </div>
            </div>

            <form onSubmit={handleSave} className="space-y-4 pt-1">
              <label className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Nama Produk</span>
                <input
                  type="text"
                  name="nama_produk"
                  className="bg-white border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-semibold transition-all shadow-sm shadow-zinc-100/50"
                  value={formState.nama_produk}
                  onChange={handleChange}
                />
              </label>

              <div className="grid grid-cols-2 gap-4">
                <label className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Kategori</span>
                  <input
                    type="text"
                    name="kategori"
                    className="bg-white border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-semibold transition-all shadow-sm shadow-zinc-100/50"
                    value={formState.kategori || ""}
                    onChange={handleChange}
                  />
                </label>
                <label className="flex flex-col space-y-1.5 focus-within:text-emerald-600 transition-colors">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Stok (Sisa)</span>
                  <input
                    type="number"
                    min={0}
                    name="stok"
                    className="bg-white border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 text-emerald-700 font-bold transition-all shadow-sm shadow-zinc-100/50"
                    value={formState.stok}
                    onChange={handleChange}
                  />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <label className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Satuan</span>
                    <input
                      type="text"
                      name="satuan"
                      className="bg-white border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-semibold transition-all shadow-sm shadow-zinc-100/50"
                      value={formState.satuan || ""}
                      onChange={handleChange}
                    />
                  </label>
                  <label className="flex flex-col space-y-1.5 focus-within:text-blue-600 transition-colors">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Harga Jual</span>
                    <div className="bg-white border border-zinc-200 rounded-xl px-3 py-3 flex items-center focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all shadow-sm shadow-zinc-100/50">
                      <span className="text-[11px] font-bold text-zinc-400 mr-2">Rp</span>
                      <input
                        type="number"
                        min={0}
                        name="harga_jual"
                        className="flex-1 bg-transparent outline-0 w-full text-zinc-800 font-bold"
                        value={formState.harga_jual}
                        onChange={handleChange}
                      />
                    </div>
                  </label>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-6">
                <button
                  type="button"
                  onClick={closeModal}
                  className="bg-red-50 text-red-600 hover:bg-red-100 rounded-xl py-3.5 font-bold transition-colors active:scale-95"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="bg-gradient-to-br from-[#FFCA40] to-[#f4b81b] text-zinc-900 border border-amber-300 rounded-xl py-3.5 font-extrabold shadow-md shadow-amber-500/20 active:scale-95 transition-all outline-none"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
