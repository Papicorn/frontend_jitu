"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  tambahTitipan,
  kurangiStokProdukPOS,
  ambilTokoById,
} from "@/lib/konsinyasiStorage";
import { useAutoSync } from "@/lib/syncEngine";

const POS_STORAGE_KEY = "jitu_products";

type PosProduct = {
  id: number | string;
  nama_produk: string;
  kategori?: string;
  satuan?: string;
  harga_jual?: number;
  stok?: number;
};

type Props = {
  storeId?: string;
};

export default function InputTitipToko({ storeId }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const resolvedStoreId = storeId ?? searchParams.get("id") ?? undefined;
  const [produkList, setProdukList] = useState<PosProduct[]>([]);
  const [selectedProdukId, setSelectedProdukId] = useState<string>("");
  const [storeName, setStoreName] = useState<string>("");
  const [isSaving, setIsSaving] = useState(false);
  const { forcePush } = useAutoSync(true);

  useEffect(() => {
    if (!resolvedStoreId) return;
    const store = ambilTokoById(resolvedStoreId);
    setStoreName(store?.nama_toko ?? "");
  }, [resolvedStoreId]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(POS_STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw) as PosProduct[];
      setProdukList(data);
    } catch (err) {
      console.error("Gagal membaca data produk POS:", err);
    }
  }, []);

  const selectedProduk = useMemo(() => {
    if (!selectedProdukId) return null;
    return produkList.find((item) => String(item.id) === selectedProdukId) ?? null;
  }, [selectedProdukId, produkList]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    if (!resolvedStoreId) {
      alert("Toko tidak ditemukan. Kembali ke daftar toko.");
      router.push("/produk/konsinyasi");
      return;
    }
    if (!selectedProduk) {
      alert("Pilih produk yang ingin dititipkan dulu ya.");
      return;
    }

    const form = e.currentTarget;
    const stokInput = form.elements.namedItem("stok_jual") as HTMLInputElement | null;
    const estimasiInput = form.elements.namedItem("estimasi") as HTMLInputElement | null;

    const stok_jual = stokInput?.value ? Number(stokInput.value) : 0;
    if (!stok_jual || stok_jual <= 0) {
      alert("Masukkan jumlah stok yang ingin dititipkan.");
      return;
    }

    const estimasi = estimasiInput?.value;
    if (!estimasi) {
      alert("Tanggal estimasi wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      tambahTitipan({
        storeId: resolvedStoreId,
        produkId: selectedProduk.id,
        product_code: (selectedProduk as any).product_code || String(selectedProduk.id).slice(0, 15),
        produkNama: selectedProduk.nama_produk,
        kategori: selectedProduk.kategori ?? "",
        satuan: selectedProduk.satuan ?? "",
        hargaJual: selectedProduk.harga_jual ?? null,
        stokTitip: stok_jual,
        estimasi,
      });
      kurangiStokProdukPOS(selectedProduk.id, stok_jual);
      
      // AUTO-PUSH
      forcePush().catch(e => console.error("[SYNC] Consignment push failed:", e));

      alert("✅ Titipan berhasil disimpan.");
      router.push(`/produk/konsinyasi/toko?id=${resolvedStoreId}`);
    } catch (err) {
      console.error("Gagal menyimpan titipan:", err);
      alert("❌ Gagal menyimpan titipan.");
    } finally {
      setIsSaving(false);
    }
  };

  const backUrl = resolvedStoreId ? `/produk/konsinyasi/toko?id=${resolvedStoreId}` : "/produk/konsinyasi";

  return (
    <div className="w-full pb-10">
      {storeName && (
        <div className="bg-amber-100 text-amber-800 text-[12px] font-bold px-4 py-3 rounded-xl mb-5 border border-amber-200 shadow-sm flex items-center justify-between">
            <span className="flex items-center gap-2">
                <span className="text-xl leading-none">📦</span>
                Titip barang ke:
            </span>
            <span className="bg-white px-2 py-0.5 rounded-md shadow-sm opacity-90">{storeName}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="flex flex-col text-zinc-700 space-y-5">
        
        {/* Pilih Produk Section */}
        <div className="bg-white p-4 sm:p-5 rounded-[2rem] shadow-sm shadow-zinc-200/40 border border-zinc-100 flex flex-col space-y-4">
            <label htmlFor="produk" className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Pilih Produk POS</span>
                <select
                    className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-bold transition-all appearance-none"
                    id="produk"
                    name="produk"
                    value={selectedProdukId}
                    onChange={(event) => setSelectedProdukId(event.target.value)}
                >
                <option value="">-- Tekan Untuk Memilih --</option>
                {produkList.map((item) => (
                    <option key={item.id} value={String(item.id)}>
                    {item.nama_produk} {item.stok ? `(Sisa: ${item.stok})` : ""}
                    </option>
                ))}
                </select>
            </label>

            <div className="bg-zinc-50/80 border border-zinc-100 text-[12px] p-4 rounded-xl shadow-inner space-y-2">
                <p className="font-extrabold text-zinc-800 text-[13px] border-b border-zinc-200 pb-1.5 mb-2">Detail Barang</p>
                {selectedProduk ? (
                <>
                    <div className="flex justify-between w-full">
                        <span className="text-zinc-500">Nama:</span>
                        <strong className="text-zinc-700">{selectedProduk.nama_produk}</strong>
                    </div>
                    <div className="flex justify-between w-full">
                        <span className="text-zinc-500">Kategori:</span>
                        <strong className="text-zinc-700">{selectedProduk.kategori || "-"}</strong>
                    </div>
                    <div className="flex justify-between w-full">
                        <span className="text-zinc-500">Harga Jual POS:</span>
                        <strong className="text-emerald-600">
                        {selectedProduk.harga_jual
                            ? `Rp${Number(selectedProduk.harga_jual).toLocaleString("id-ID")}`
                            : "-"}
                        </strong>
                    </div>
                    <div className="flex justify-between w-full pt-1 mt-1 border-t border-zinc-200 border-dashed">
                        <span className="text-zinc-500">Stok Induk Tersedia:</span>
                        <strong className="text-amber-600 text-[14px]">{selectedProduk.stok ?? "-"} {selectedProduk.satuan ?? ""}</strong>
                    </div>
                </>
                ) : (
                <p className="text-zinc-400 text-center italic py-2">Pilih produk di atas untuk melihat detail.</p>
                )}
            </div>
        </div>

        {/* Input Quantities */}
        <div className="bg-white p-4 sm:p-5 rounded-[2rem] shadow-sm shadow-zinc-200/40 border border-zinc-100 flex flex-col space-y-4">
            <label htmlFor="stok_jual" className="flex flex-col space-y-1.5 focus-within:text-blue-600 transition-colors">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Kirim Berapa Pcs?</span>
                <div className="bg-zinc-50/50 border border-zinc-200 focus-within:bg-white focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 rounded-xl px-4 flex items-center transition-all overflow-hidden h-[46px]">
                    <input type="number" name="stok_jual" id="stok_jual" className="w-full bg-transparent outline-0 text-zinc-800 font-extrabold text-[15px] h-full" placeholder="0" min="1" required />
                </div>
            </label>

            <label htmlFor="estimasi" className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Tgl Estimasi Penarikan / Cek</span>
                <div className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 h-[46px] flex items-center shadow-sm">
                    <input type="date" name="estimasi" id="estimasi" className="w-full bg-transparent outline-0 text-zinc-800 font-bold h-full" required />
                </div>
            </label>

            <div className="bg-red-50 text-red-600 text-[11px] font-medium px-3 py-2 rounded-lg flex items-start space-x-2">
                <span className="mt-0.5">⚠️</span>
                <p>Pastikan stok fisik POS mencukupi, jangan mengirim melebih stok induk.</p>
            </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4 ">
          <Link href={backUrl} className="w-full h-full">
            <button
              type="button"
              className="w-full h-full flex items-center justify-center bg-zinc-50 text-zinc-600 hover:bg-zinc-100 border border-zinc-200 rounded-xl py-3.5 font-bold transition-colors active:scale-95 text-[15px]"
            >
              Kembali
            </button>
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="w-full bg-gradient-to-br from-[#FFCA40] to-[#f4b81b] text-zinc-900 border border-amber-300 rounded-xl py-3.5 font-extrabold shadow-md shadow-amber-500/20 active:scale-95 transition-all text-[15px] outline-none tracking-tight disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? "Menyimpan..." : "Kirim Titipan"}
          </button>
        </div>
      </form>
    </div>
  );
}
