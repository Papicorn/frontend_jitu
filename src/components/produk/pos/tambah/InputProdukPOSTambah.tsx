"use client";

import Image from "next/image";
import Link from "next/link";
import { useAutoSync } from "@/lib/syncEngine";

// key untuk nyimpen data produk di localStorage
const STORAGE_KEY = "jitu_products";

// ambil list produk dari localStorage
function getStoredProducts() {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

// simpan 1 produk ke localStorage (append ke array lama)
function saveProductToLocal(data: any) {
  if (typeof window === "undefined") return;
  const list = getStoredProducts();
  list.push(data);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
}

/** optional: ubah file gambar ke base64 */
function toBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = reject;
    r.readAsDataURL(file);
  });
}

export default function InputProdukPOSTambah() {
  const { forcePush } = useAutoSync(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;

    const nama_produk = (form.elements.namedItem("nama_produk") as HTMLInputElement)?.value.trim();
    const deskripsi = (form.elements.namedItem("deskripsi") as HTMLTextAreaElement)?.value.trim();
    const kategori = (form.elements.namedItem("kategori") as HTMLSelectElement)?.value;
    const satuan   = (form.elements.namedItem("satuan") as HTMLSelectElement)?.value;
    const harga_modal = Number((form.elements.namedItem("harga_modal") as HTMLInputElement)?.value || 0);
    const harga_jual  = Number((form.elements.namedItem("harga_jual") as HTMLInputElement)?.value || 0);
    const stok        = Number((form.elements.namedItem("stok") as HTMLInputElement)?.value || 0);
    const gambarInput = form.elements.namedItem("gambar") as HTMLInputElement | null;

    // (opsional) simpan gambar sebagai base64 kecil; skip kalau tidak dipilih
    let gambar_base64: string | null = null;
    if (gambarInput?.files && gambarInput.files[0]) {
      const file = gambarInput.files[0];
      if (file.size <= 300 * 1024) {
        gambar_base64 = await toBase64(file);
      }
    }

    if (!nama_produk || !kategori || !satuan) {
      alert("Isi minimal nama, kategori, dan satuan ya.");
      return;
    }

    const data = {
      id: Date.now(), // id sederhana
      nama_produk,
      deskripsi,
      kategori,
      satuan,
      harga_modal,
      harga_jual,
      stok,
      gambar_base64, // bisa null
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    try {
      saveProductToLocal(data);
      form.reset();

      // --- AUTO-PUSH AFTER CREATE ---
      try {
          console.log("[SILENT-SYNC] New product created, pushing to cloud...");
          await forcePush();
      } catch (err) {
          console.warn("[SILENT-SYNC] Product push failed:", err);
      }

      alert("✅ Produk tersimpan & disinkronkan ke Cloud!");
    } catch (err: any) {
      console.error("Gagal simpan:", err);
      alert("❌ Gagal menyimpan ke data lokal.");
    }
  };

  return (
    <div className="w-full pb-8">
      {/* PENTING: bungkus semua input dalam <form> dan pakai onSubmit */}
      <form onSubmit={handleSubmit} className="flex flex-col text-zinc-700 space-y-5">
        
        {/* GAMBAR PRODUK */}
        <label htmlFor="gambar" className="flex flex-col space-y-1.5 cursor-pointer group">
          <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Gambar Produk</span>
          <div className="bg-white hover:bg-zinc-50 shadow-sm shadow-zinc-200/30 border-2 border-dashed border-zinc-200 hover:border-amber-400 py-6 px-4 rounded-2xl flex flex-col items-center justify-center transition-colors">
            <div className="bg-amber-100/50 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform">
              <div className="w-7 h-7 relative text-amber-500">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6.827 6.175A2.31 2.31 0 0 1 5.186 7.23c-.38.054-.757.112-1.134.175C2.999 7.58 2.25 8.507 2.25 9.574V18a2.25 2.25 0 0 0 2.25 2.25h15A2.25 2.25 0 0 0 21.75 18V9.574c0-1.067-.75-1.994-1.802-2.169a47.865 47.865 0 0 0-1.134-.175 2.31 2.31 0 0 1-1.64-1.055l-.822-1.316a2.192 2.192 0 0 0-1.736-1.039 48.774 48.774 0 0 0-5.232 0 2.192 2.192 0 0 0-1.736 1.039l-.821 1.316Z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 12.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0ZM18.75 10.5h.008v.008h-.008V10.5Z" />
                </svg>
              </div>
            </div>
            <div className="text-center space-y-1">
              <p className="text-[13px] font-bold text-zinc-700">Pilih Foto (Opsional)</p>
              <p className="text-[11px] font-medium text-zinc-400">Maksimal ukuran file 300KB</p>
            </div>
            <input type="file" hidden name="gambar" id="gambar" accept="image/*" />
          </div>
        </label>

        {/* Info Dasar */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm shadow-zinc-200/40 border border-zinc-100 flex flex-col space-y-4">
            <label htmlFor="nama_produk" className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Nama Produk</span>
            <input
                type="text"
                name="nama_produk"
                id="nama_produk"
                className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-semibold transition-all"
                placeholder="Contoh: Kripik Pisang Manis"
                required
            />
            </label>

            <div className="grid grid-cols-2 gap-4">
                <label htmlFor="kategori" className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Kategori</span>
                <select
                    className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-3 py-3 outline-0 focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-semibold transition-all appearance-none"
                    id="kategori"
                    name="kategori"
                    defaultValue=""
                >
                    <option value="" disabled>Pilih Kategori</option>
                    <option value="makanan">Makanan</option>
                    <option value="minuman">Minuman</option>
                    <option value="pakaian">Pakaian</option>
                    <option value="elektronik">Elektronik</option>
                    <option value="lainnya">Lainnya</option>
                </select>
                </label>

                <label htmlFor="satuan" className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Satuan Dasar</span>
                <select
                    className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-3 py-3 outline-0 focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-semibold transition-all appearance-none"
                    id="satuan"
                    name="satuan"
                    defaultValue=""
                >
                    <option value="" disabled>Pilih Satuan</option>
                    <option value="pcs">Pcs</option>
                    <option value="kg">KG</option>
                    <option value="pack">Pack</option>
                    <option value="liter">Liter</option>
                    <option value="lainnya">Lainnya</option>
                </select>
                </label>
            </div>
        </div>

        {/* Harga & Stok */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm shadow-zinc-200/40 border border-zinc-100 grid grid-cols-2 gap-4">
            <label htmlFor="harga_jual" className="flex flex-col space-y-1.5 focus-within:text-blue-600 transition-colors">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Harga Jual</span>
            <div className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-3 flex items-center focus-within:bg-white focus-within:border-blue-400 focus-within:ring-4 focus-within:ring-blue-500/10 transition-all overflow-hidden h-[46px]">
                <p className="text-[11px] font-bold text-zinc-400 mr-2 shrink-0">Rp</p>
                <input
                type="number"
                name="harga_jual"
                id="harga_jual"
                className="w-full bg-transparent outline-0 text-zinc-800 font-bold tracking-tight h-full"
                placeholder="10000"
                min="0"
                step="1"
                />
            </div>
            </label>

            <label htmlFor="stok" className="flex flex-col space-y-1.5 focus-within:text-emerald-600 transition-colors">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Stok Awal</span>
            <input
                type="number"
                name="stok"
                id="stok"
                className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 h-[46px] outline-0 focus:bg-white focus:border-emerald-400 focus:ring-4 focus:ring-emerald-500/10 text-emerald-700 font-bold transition-all"
                placeholder="Misal 50"
                min="0"
                step="1"
            />
            </label>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4 mt-8">
          <Link href="/produk/pos" className="w-full h-full">
            <button
              type="button"
              className="w-full h-full flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 rounded-xl py-3.5 font-bold transition-colors active:scale-95 text-[15px]"
            >
              Batal Bikin
            </button>
          </Link>
          <button
            type="submit"
            className="w-full bg-gradient-to-br from-[#FFCA40] to-[#f4b81b] text-zinc-900 border border-amber-300 rounded-xl py-3.5 font-extrabold shadow-md shadow-amber-500/20 active:scale-95 transition-all text-[15px] outline-none tracking-tight"
          >
            Simpan Produk
          </button>
        </div>
      </form>
    </div>
  );
}
