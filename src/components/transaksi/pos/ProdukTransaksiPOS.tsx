"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { kurangiStokProdukPOS } from "@/lib/konsinyasiStorage";
import Link from "next/link";
import { useAutoSync } from "@/lib/syncEngine";

interface Produk {
  id: number;
  nama_produk: string;
  harga_jual: number;
  stok: number;
  gambar_base64?: string | null;
  kategori?: string;
}

interface CartItem {
  id: number;
  nama_produk: string;
  harga_jual: number;
  qty: number;
  kategori?: string;
}

type Step = "idle" | "detail" | "payment" | "success";
type PaymentMethod = "tunai" | "transfer";

interface Receipt {
  items: CartItem[];
  subtotal: number;
  totalItems: number;
  paymentMethod: PaymentMethod;
}

type PosTransaksi = {
  id: number;
  items: CartItem[];
  subtotal: number;
  totalItems: number;
  paymentMethod: PaymentMethod;
  created_at: string;
};

const STORAGE_KEY = "jitu_products";
const POS_TRANSAKSI_KEY = "jitu_pos_transactions";
const SEARCH_EVENT = "pos-search-term";

const formatCurrency = (value: number) =>
  `Rp${Number(value || 0).toLocaleString("id-ID")}`;

export default function ProdukTransaksiPOS() {
  // --- INJEKSI AUTO-PULL CLOUD DATA SILUMAN ---
  const { status, forcePush } = useAutoSync(true);

  const [produkList, setProdukList] = useState<Produk[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentStep, setCurrentStep] = useState<Step>("idle");
  const [lastReceipt, setLastReceipt] = useState<Receipt | null>(null);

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
    
    // Listener untuk menangkap sinyal dari syncEngine.ts bahwa Pull selesai
    const handleReloadSignal = () => loadProduk();
    window.addEventListener("jitu-force-reload-pos", handleReloadSignal);
    
    return () => window.removeEventListener("jitu-force-reload-pos", handleReloadSignal);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const handler = (event: Event) => {
      const custom = event as CustomEvent<string>;
      setSearchTerm((custom.detail || "").toLowerCase());
    };
    window.addEventListener(SEARCH_EVENT, handler);
    return () => window.removeEventListener(SEARCH_EVENT, handler);
  }, []);

  useEffect(() => {
    if (cart.length === 0 && currentStep !== "success") {
      setCurrentStep("idle");
    }
  }, [cart.length, currentStep]);

  const filteredProdukList = useMemo(() => {
    if (!searchTerm) return produkList;
    return produkList.filter((p) =>
      p.nama_produk.toLowerCase().includes(searchTerm)
    );
  }, [produkList, searchTerm]);

  const isInCart = (id: number) => cart.some((c) => c.id === id);

  const toggleCartItem = (p: Produk) => {
    setCart((prev) => {
      const exist = prev.find((item) => item.id === p.id);
      if (exist) {
        return prev.filter((item) => item.id !== p.id);
      }
      return [
        ...prev,
        {
          id: p.id,
          nama_produk: p.nama_produk,
          harga_jual: p.harga_jual,
          qty: 1,
        },
      ];
    });
  };

  const changeQty = (id: number, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id !== id) return item;
          const produk = produkList.find((p) => p.id === id);
          const stok = produk?.stok ?? Number.MAX_SAFE_INTEGER;
          const nextQty = Math.min(stok, Math.max(0, item.qty + delta));
          return nextQty === 0 ? null : { ...item, qty: nextQty };
        })
        .filter((item): item is CartItem => Boolean(item))
    );
  };

  const removeFromCart = (id: number) => {
    setCart((prev) => prev.filter((item) => item.id !== id));
  };

  const subtotal = cart.reduce(
    (sum, item) => sum + item.qty * (item.harga_jual || 0),
    0
  );
  const totalItems = cart.reduce((sum, item) => sum + item.qty, 0);
  const hasData = filteredProdukList.length > 0;

  const handleProceedToDetail = () => {
    if (cart.length === 0) return;
    setCurrentStep("detail");
  };

  const handleOpenPayment = () => {
    if (cart.length === 0) return;
    setCurrentStep("payment");
  };

  const handleSelectPayment = async (method: PaymentMethod) => {
    if (cart.length === 0) return;
    const transaksi: PosTransaksi = {
      id: Date.now(),
      items: cart.map((item) => {
        const produk = produkList.find((p) => p.id === item.id);
        return {
          ...item,
          kategori: produk?.kategori ?? "Tanpa Kategori",
        };
      }),
      subtotal,
      totalItems,
      paymentMethod: method,
      created_at: new Date().toISOString(),
    };
    simpanTransaksiPOS(transaksi);
    cart.forEach((item) => kurangiStokProdukPOS(item.id, item.qty));
    loadProduk();
    setLastReceipt({
      items: transaksi.items.map(({ kategori, ...rest }) => rest),
      subtotal: transaksi.subtotal,
      totalItems: transaksi.totalItems,
      paymentMethod: transaksi.paymentMethod,
    });
    setCurrentStep("success");
    setCart([]);

    // --- AUTOMATIC PUSH AFTER SUCCESS ---
    // Segera kirim data transaksi & stok ke Cloud agar kasir lain dapet info terupdate
    try {
        console.log("[SILENT-SYNC] Triggering Auto-Push after transaction...");
        await forcePush();
    } catch (err) {
        console.warn("[SILENT-SYNC] Auto-Push failed (will retry in background pull/push):", err);
    }
  };

  const handleResetTransaction = () => {
    setLastReceipt(null);
    setCurrentStep("idle");
  };

  const paymentLabel = (method: PaymentMethod) =>
    method === "tunai" ? "Tunai" : "Transfer/Kredit";

const orderList = (items: CartItem[]) => (
  <div className="space-y-3">
    {items.map((item) => (
      <div
        key={item.id}
          className="flex items-center justify-between text-sm text-zinc-800"
        >
          <div className="flex items-center gap-2">
            <div className="w-12 h-12 relative rounded-lg overflow-hidden bg-zinc-100">
              <Image
                src={
                  produkList.find((p) => p.id === item.id)?.gambar_base64 ||
                  "/assets/image/ubi-ungu.jpg"
                }
                alt={item.nama_produk}
                fill
                className="object-cover"
              />
            </div>
            <div>
              <p className="font-semibold leading-5">{item.nama_produk}</p>
              <p className="text-xs text-zinc-500">
                {formatCurrency(item.harga_jual)} × {item.qty}
              </p>
            </div>
          </div>
          <p className="font-semibold">
            {formatCurrency(item.harga_jual * item.qty)}
          </p>
        </div>
      ))}
  </div>
);

function simpanTransaksiPOS(transaksi: PosTransaksi) {
  if (typeof window === "undefined") return;
  try {
    const raw = localStorage.getItem(POS_TRANSAKSI_KEY);
    const list = raw ? (JSON.parse(raw) as PosTransaksi[]) : [];
    list.push(transaksi);
    localStorage.setItem(POS_TRANSAKSI_KEY, JSON.stringify(list));
  } catch (err) {
    console.error("Gagal menyimpan transaksi POS:", err);
  }
}

  return (
    <div className="w-full space-y-3">
      {!hasData && (
        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-center">
            <p className="text-zinc-500 text-[13px] font-medium">Belum ada produk tersimpan. Tambahkan produk di halaman POS.</p>
        </div>
      )}

      {hasData && filteredProdukList.length === 0 && (
        <div className="bg-zinc-50 border border-zinc-200 rounded-xl p-4 text-center">
            <p className="text-zinc-500 text-[13px] font-medium">Produk tidak ditemukan. Coba kata kunci lain.</p>
        </div>
      )}

      {/* Grid Katalog Produk */}
      <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4">
        {filteredProdukList.filter((p) => p.stok != 0 ).length > 0 ? (
          filteredProdukList.filter((p) => p.stok != 0).map((p) => (
            <label key={p.id} htmlFor={`produk-${p.id}`} className="block relative cursor-pointer group">
            <input
              type="checkbox"
              id={`produk-${p.id}`}
              name="transaksi"
              className="peer hidden"
              checked={isInCart(p.id)}
              onChange={() => toggleCartItem(p)}
            />

            <div
              className={`
                rounded-2xl shadow-sm overflow-hidden flex flex-col h-full
                bg-white border transition-all duration-200 
                ${isInCart(p.id) ? 'border-amber-400 bg-amber-50/30 ring-4 ring-amber-500/10 scale-[0.98]' : 'border-zinc-200/60 hover:border-amber-300 hover:shadow-md'}
              `}
            >
              <div className="w-full relative aspect-square bg-zinc-100 overflow-hidden">
                <Image
                  src={p.gambar_base64 || "/assets/image/ubi-ungu.jpg"}
                  className={`object-cover transition-transform duration-500 ${isInCart(p.id) ? 'scale-110' : 'group-hover:scale-105'}`}
                  alt={p.nama_produk}
                  fill
                />
                
                {/* Badge Sisa Stok Bergaya Premium */}
                <div className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur-md shadow-sm text-[10px] text-zinc-800 rounded px-1.5 py-0.5 font-bold border border-white/50">
                  {p.stok ?? 0} <span className="text-[8px] font-semibold text-zinc-500">Stok</span>
                </div>
                
                {/* Indikator Checklist - Muncul bila dipilih */}
                {isInCart(p.id) && (
                    <div className="absolute top-1.5 right-1.5 w-5 h-5 bg-amber-500 text-white rounded-full flex items-center justify-center shadow-md animate-in zoom-in-50 duration-200">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                )}
              </div>
              <div className="pt-2 px-2 pb-2.5 space-y-0.5 grow text-sm flex flex-col justify-between bg-gradient-to-b from-white to-zinc-50/50">
                <p className="text-zinc-700 font-bold leading-tight text-[12px] line-clamp-2">{p.nama_produk}</p>
                <p className="font-extrabold text-emerald-600 text-[13px] tracking-tight">
                  {formatCurrency(p.harga_jual)}
                </p>
              </div>
            </div>
          </label>
        ))) : (
          <div className="col-span-full text-center text-zinc-500 py-6 text-[13px] bg-zinc-50 rounded-xl border border-zinc-200">
            Seluruh stok produk kosong.<br /><Link href="/produk/pos" className="text-amber-600 font-extrabold mt-1 inline-block hover:underline">Tambah stok di sini</Link>
          </div>
        )}
      </div>

      {/* Floating Cart Panel (Pulau Belanja) */}
      {cart.length > 0 && (
        <div className="fixed bottom-6 left-0 right-0 px-5 sm:px-4 z-60 flex justify-center animate-in slide-in-from-bottom-5 duration-300">
          <div className="bg-white/90 backdrop-blur-md rounded-[2rem] p-4 w-full md:max-w-md shadow-[0_10px_30px_rgba(0,0,0,0.15)] border border-white space-y-3">
            <div className="space-y-2.5 max-h-40 overflow-y-auto overflow-x-hidden pr-2 custom-scrollbar">
              {cart.map((item) => (
                <div
                  key={item.id}
                  className="bg-zinc-50/70 rounded-xl px-3 py-2 flex items-center justify-between text-sm border border-zinc-100/50"
                >
                  <div className="flex items-center gap-2 max-w-[55%]">
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="w-6 h-6 shrink-0 flex items-center justify-center rounded-full bg-red-100 text-[10px] text-red-500 font-bold active:scale-90 transition-transform"
                    >
                      ✕
                    </button>
                    <span className="font-bold text-zinc-700 text-[12px] leading-tight truncate">
                      {item.nama_produk}
                    </span>
                  </div>
                  <div className="flex items-center bg-white rounded-lg border border-zinc-200 shadow-sm overflow-hidden h-7 shrink-0">
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, -1)}
                      className="w-7 h-full flex items-center justify-center bg-zinc-50 hover:bg-zinc-100 text-zinc-600 text-sm font-bold active:bg-zinc-200 transition-colors"
                    >
                      −
                    </button>
                    <span className="w-7 text-center text-zinc-800 text-[12px] font-extrabold border-x border-zinc-100 bg-white">
                      {item.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => changeQty(item.id, 1)}
                      className="w-7 h-full flex items-center justify-center bg-emerald-50 hover:bg-emerald-100 text-emerald-600 text-sm font-bold active:bg-emerald-200 transition-colors"
                    >
                      +
                    </button>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="flex items-center justify-between border-t border-zinc-100 pt-3 mt-1">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-500">{totalItems} Item Terpilih</p>
                <p className="text-[18px] font-black text-zinc-800 tracking-tight leading-none mt-0.5">
                  {formatCurrency(subtotal)}
                </p>
              </div>
              <button
                type="button"
                onClick={handleProceedToDetail}
                className="bg-gradient-to-r from-amber-400 to-amber-500 hover:to-amber-400 text-zinc-900 rounded-xl px-6 py-3 text-[14px] font-extrabold shadow-md shadow-amber-500/20 active:scale-95 transition-all"
              >
                Proses Pesanan
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal - Rincian Pesanan (Detail) */}
      {currentStep === "detail" && cart.length > 0 && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-md flex items-end sm:items-center justify-center z-60 px-5 sm:px-4 pb-6 sm:pb-0 animate-in fade-in duration-200">
          <div className="bg-white w-full md:max-w-md rounded-[2rem] overflow-hidden shadow-2xl flex flex-col scale-100 animate-in slide-in-from-bottom-8 sm:zoom-in-95 duration-300">
            <div className="bg-zinc-50/80 p-5 border-b border-zinc-100 flex items-center justify-between">
              <p className="font-extrabold text-[16px] text-zinc-800">Rincian Pembayaran</p>
              <button
                type="button"
                onClick={() => setCurrentStep("idle")}
                className="w-8 h-8 flex items-center justify-center bg-zinc-200/50 hover:bg-red-100 text-zinc-500 hover:text-red-500 rounded-full transition-colors font-bold text-[12px]"
              >
                ✕
              </button>
            </div>
            
            <div className="p-5 space-y-4">
                <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1">
                {cart.map((item) => (
                    <div
                    key={item.id}
                    className="border border-zinc-100 rounded-2xl p-3 flex items-center justify-between text-sm shadow-sm"
                    >
                    <div className="max-w-[100%]">
                        <p className="font-extrabold text-zinc-800 text-[13px] leading-tight mb-0.5 truncate">
                        {item.nama_produk}
                        </p>
                        <p className="text-[11px] font-medium text-emerald-600">
                        {formatCurrency(item.harga_jual)}
                        </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                        <div className="flex items-center bg-zinc-50 rounded-lg border border-zinc-200 overflow-hidden h-7">
                            <button
                                type="button"
                                onClick={() => changeQty(item.id, -1)}
                                className="w-7 h-full flex items-center justify-center text-zinc-600 text-sm font-bold active:bg-zinc-200"
                            >
                                −
                            </button>
                            <span className="w-7 text-center text-zinc-800 text-[11px] font-extrabold">
                                {item.qty}
                            </span>
                            <button
                                type="button"
                                onClick={() => changeQty(item.id, 1)}
                                className="w-7 h-full flex items-center justify-center text-emerald-600 text-sm font-bold active:bg-emerald-100"
                            >
                                +
                            </button>
                        </div>
                        <button
                            type="button"
                            onClick={() => removeFromCart(item.id)}
                            className="w-7 h-7 flex items-center justify-center rounded-lg bg-red-50 text-red-500 font-bold active:scale-90"
                        >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                        </button>
                    </div>
                    </div>
                ))}
                </div>

                <div className="bg-amber-50/50 rounded-2xl p-4 border border-amber-100 space-y-1">
                    <div className="flex items-center justify-between text-[12px] font-bold text-zinc-500">
                        <span>Total Kuantitas</span>
                        <span>{totalItems} Pcs Produk</span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-800 pt-1">
                        <span className="font-extrabold text-[14px]">Subtotal Tagihan</span>
                        <span className="font-black text-[18px] text-amber-700">{formatCurrency(subtotal)}</span>
                    </div>
                </div>

                <button
                type="button"
                onClick={handleOpenPayment}
                className="w-full bg-zinc-900 text-white rounded-xl py-3.5 font-extrabold text-[14px] shadow-md shadow-zinc-900/20 active:scale-95 transition-transform"
                >
                Pilih Metode Pembayaran
                </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal - Pilih Metode Pembayaran */}
      {currentStep === "payment" && cart.length > 0 && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-end sm:items-center justify-center z-60 px-5 sm:px-4 pb-6 sm:pb-0 font-sans animate-in fade-in duration-200">
          <div className="w-full md:max-w-md space-y-3 animate-in slide-in-from-bottom-8 sm:zoom-in-95 duration-300">
            <div className="bg-white rounded-[2rem] overflow-hidden shadow-xl">
                <div className="bg-zinc-50 border-b border-zinc-100 p-4 flex items-center justify-between">
                    <button
                        type="button"
                        onClick={() => setCurrentStep("detail")}
                        className="flex items-center text-[12px] font-bold text-zinc-500 hover:text-zinc-800 bg-white border border-zinc-200 rounded-full px-3 py-1.5 transition-colors"
                    >
                        <svg className="w-3 h-3 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
                        </svg>
                        Kembali
                    </button>
                    <p className="font-extrabold text-[14px] text-zinc-700">Pilih Tunai / Non-Tunai</p>
                </div>
                
                <div className="p-5">
                    {orderList(cart)}
                    <div className="flex items-center justify-between text-[14px] font-black text-zinc-800 pt-4 mt-4 border-t border-zinc-200 border-dashed">
                        <span>Grand Total</span>
                        <span className="text-emerald-600 text-[18px]">{formatCurrency(subtotal)}</span>
                    </div>
                </div>
            </div>

            <div className="bg-white rounded-[2rem] p-5 shadow-xl space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-widest text-center text-zinc-400 mb-2">Pilihan Saluran Bayar</p>
              
              <button
                type="button"
                onClick={() => handleSelectPayment("tunai")}
                className="w-full flex items-center justify-center gap-2 group bg-zinc-50 hover:bg-emerald-50 border border-zinc-200 hover:border-emerald-300 rounded-2xl py-3.5 text-center transition-all active:scale-95 shadow-sm"
              >
                <div className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-colors">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                </div>
                <span className="font-extrabold text-zinc-700 text-[14px] group-hover:text-emerald-800">Uang Tunai (Cash)</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectPayment("transfer")}
                className="w-full flex items-center justify-center gap-2 group bg-zinc-50 hover:bg-blue-50 border border-zinc-200 hover:border-blue-300 rounded-2xl py-3.5 text-center transition-all active:scale-95 shadow-sm"
              >
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-colors">
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                    </svg>
                </div>
                <span className="font-extrabold text-zinc-700 text-[14px] group-hover:text-blue-800">Transfer QRIS / Bank / Kredit</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal - Transaksi Sukses & Struk (Receipt) */}
      {currentStep === "success" && lastReceipt && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-60 px-5 font-sans animate-in fade-in duration-200">
          <div className="w-full max-w-[340px] flex flex-col scale-100 animate-in zoom-in-95 duration-300">
            {/* Tanda Sukses */}
            <div className="flex justify-center mb-4 relative z-10">
                <div className="w-16 h-16 rounded-full bg-emerald-500 flex items-center justify-center border-4 border-white shadow-xl shadow-emerald-500/30">
                    <div className="animate-ping absolute w-16 h-16 rounded-full bg-emerald-400 opacity-60"></div>
                    <svg className="w-8 h-8 text-white z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                </div>
            </div>

            {/* Badan Struk */}
            <div className="bg-[#f9f9f9] bg-[url('/assets/image/receipt-bg.png')] w-full rounded-t-xl rounded-b-sm border border-zinc-200 shadow-2xl relative overflow-hidden text-zinc-700">
                <div className="p-6 pb-2 text-center border-b border-zinc-300/60 border-dashed">
                    <p className="font-black text-[18px] text-zinc-900 tracking-tight leading-none mb-1">Transaksi Berhasil</p>
                    <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">{new Date().toLocaleString('id-ID', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>

                <div className="p-5 overflow-y-auto max-h-[40vh] space-y-3">
                    {lastReceipt.items.map((item) => (
                        <div key={item.id} className="flex justify-between items-start text-[12px]">
                            <div className="max-w-[70%]">
                                <p className="font-bold text-zinc-800 leading-tight">{item.nama_produk}</p>
                                <p className="text-zinc-500 text-[10px]">{item.qty} x {formatCurrency(item.harga_jual)}</p>
                            </div>
                            <span className="font-bold text-zinc-900 text-right">{formatCurrency(item.harga_jual * item.qty)}</span>
                        </div>
                    ))}
                </div>

                {/* Struk Zig-Zag Bottom Pattern & Total */}
                <div className="px-5 pb-5 pt-3 bg-white border-t border-zinc-300/60 border-dashed relative">
                    {/* Lingkaran-lingkaran kecil di perbatasan */}
                    <div className="absolute top-[-8px] left-[-8px] w-4 h-4 rounded-full bg-black/60 shadow-inner"></div>
                    <div className="absolute top-[-8px] right-[-8px] w-4 h-4 rounded-full bg-black/60 shadow-inner"></div>
                    
                    <div className="space-y-1.5 text-[12px] font-medium text-zinc-500 mb-3">
                        <div className="flex items-center justify-between">
                            <span>Metode Pembayaran</span>
                            <span className="text-zinc-800 font-bold uppercase">{paymentLabel(lastReceipt.paymentMethod)}</span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span>Subtotal ({lastReceipt.totalItems} Barang)</span>
                            <span className="text-zinc-800 font-bold">{formatCurrency(lastReceipt.subtotal)}</span>
                        </div>
                    </div>
                    
                    <div className="bg-zinc-100 rounded-lg p-3 flex items-center justify-between border border-zinc-200">
                        <span className="font-extrabold text-zinc-600 text-[13px]">Total Dibayar</span>
                        <span className="text-[18px] font-black text-emerald-600">{formatCurrency(lastReceipt.subtotal)}</span>
                    </div>
                </div>
            </div>

            {/* Action Tutup */}
            <button
              type="button"
              onClick={handleResetTransaction}
              className="mt-6 w-full bg-white text-zinc-900 rounded-2xl py-3.5 font-extrabold text-[14px] shadow-lg shadow-black/10 active:scale-95 transition-transform"
            >
              Catat Transaksi Baru
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
