"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { tambahToko } from "@/lib/konsinyasiStorage";
import { useAutoSync } from "@/lib/syncEngine";

export default function InputTokoKonTambah() {
  const router = useRouter();
  const [isSaving, setIsSaving] = useState(false);
  const { forcePush } = useAutoSync(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (isSaving) return;
    const form = e.currentTarget;

    const nama_toko = (form.elements.namedItem("nama_toko") as HTMLInputElement)?.value.trim();
    const lokasi_toko = (form.elements.namedItem("lokasi_toko") as HTMLTextAreaElement)?.value.trim();
    const pemilik = (form.elements.namedItem("pemilik") as HTMLInputElement)?.value.trim();
    const kontak = (form.elements.namedItem("kontak") as HTMLInputElement)?.value.trim();
    const komisi_nominal_raw = (form.elements.namedItem("komisi_nominal") as HTMLInputElement)?.value;
    const komisi_persen_raw = (form.elements.namedItem("komisi_persen") as HTMLInputElement)?.value;

    if (!nama_toko) {
      alert("Nama toko wajib diisi.");
      return;
    }

    setIsSaving(true);
    try {
      const komisi_nominal = komisi_nominal_raw?.trim()
        ? Number(komisi_nominal_raw)
        : null;
      const komisi_persen = komisi_persen_raw?.trim()
        ? Number(komisi_persen_raw)
        : null;

      const newStore = tambahToko({
        nama_toko,
        lokasi_toko,
        pemilik,
        kontak,
        komisi_nominal: typeof komisi_nominal === "number" && !Number.isNaN(komisi_nominal) ? komisi_nominal : null,
        komisi_persen: typeof komisi_persen === "number" && !Number.isNaN(komisi_persen) ? komisi_persen : null,
      });

      form.reset();
      
      // AUTO-PUSH
      forcePush().catch(e => console.error("[SYNC] Store push failed:", e));

      alert("✅ Toko berhasil disimpan & sinkron!");
      router.push(`/produk/konsinyasi/toko?id=${newStore.id}`);
    } catch (err) {
      console.error("Gagal menyimpan toko konsinyasi:", err);
      alert("❌ Gagal menyimpan toko. Ulangi lagi ya.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="w-full pb-8">
      <form onSubmit={handleSubmit} className="flex flex-col text-zinc-700 space-y-5">

        {/* Profil Toko */}
        <div className="bg-white p-4 sm:p-5 rounded-[2rem] shadow-sm shadow-zinc-200/40 border border-zinc-100 flex flex-col space-y-4">
            <h3 className="text-[13px] font-extrabold text-zinc-800 border-b border-zinc-100 pb-2 mb-1 flex items-center gap-2">
                <span className="text-amber-500">🏪</span> Profil Toko
            </h3>

            <label htmlFor="nama_toko" className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Nama Toko</span>
                <input
                    type="text"
                    name="nama_toko"
                    id="nama_toko"
                    className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-semibold transition-all"
                    placeholder="Misal: Warung Sembako Makmur"
                    required
                />
            </label>

            <label htmlFor="lokasi_toko" className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Lokasi Toko</span>
                <textarea 
                    name="lokasi_toko" 
                    id="lokasi_toko" 
                    className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-semibold transition-all resize-none" 
                    rows={3} 
                    placeholder="Detail alamat toko/warung..."
                ></textarea>
            </label>
        </div>

        {/* Kontak Rekanan */}
        <div className="bg-white p-4 sm:p-5 rounded-[2rem] shadow-sm shadow-zinc-200/40 border border-zinc-100 flex flex-col space-y-4">
            <h3 className="text-[13px] font-extrabold text-zinc-800 border-b border-zinc-100 pb-2 mb-1 flex items-center gap-2">
                <span className="text-blue-500">📞</span> Kontak Rekanan
            </h3>

            <div className="grid grid-cols-2 gap-4">
                <label htmlFor="pemilik" className="flex flex-col space-y-1.5 focus-within:text-blue-600 transition-colors">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Nama Pemilik</span>
                    <input
                        type="text"
                        name="pemilik"
                        id="pemilik"
                        className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 text-zinc-800 font-semibold transition-all"
                        placeholder="Misal: Bp. Joko"
                        required
                    />
                </label>

                <label htmlFor="kontak" className="flex flex-col space-y-1.5 focus-within:text-blue-600 transition-colors">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">No. WhatsApp</span>
                    <input
                        type="text"
                        name="kontak"
                        id="kontak"
                        className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:bg-white focus:border-blue-400 focus:ring-4 focus:ring-blue-500/10 text-zinc-800 font-semibold transition-all"
                        placeholder="0812..."
                        required
                    />
                </label>
            </div>
        </div>

        {/* Komisi */}
        <div className="bg-white p-4 sm:p-5 rounded-[2rem] shadow-sm shadow-zinc-200/40 border border-zinc-100 flex flex-col space-y-4">
            <h3 className="text-[13px] font-extrabold text-zinc-800 border-b border-zinc-100 pb-2 mb-1 flex items-center gap-2">
                <span className="text-emerald-500">🤝</span> Kesepakatan Komisi
            </h3>
            
            <div className="flex flex-col space-y-1.5">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1 mb-1">Pilih Salah Satu Metode Komisi</span>
                <div className="grid grid-cols-2 gap-4">
                    <label htmlFor="komisi_nominal" className="flex flex-col focus-within:text-emerald-600 transition-colors">
                        <div className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-3 flex items-center focus-within:bg-white focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-500/10 transition-all overflow-hidden h-[46px]">
                            <p className="text-[11px] font-bold text-zinc-400 mr-2 shrink-0">Rp</p>
                            <input
                            type="number"
                            name="komisi_nominal"
                            id="komisi_nominal"
                            className="w-full bg-transparent outline-0 text-zinc-800 font-bold tracking-tight h-full text-left"
                            placeholder="Nominal"
                            min="0"
                            step="1"
                            />
                        </div>
                    </label>

                    <label htmlFor="komisi_persen" className="flex flex-col focus-within:text-indigo-600 transition-colors">
                        <div className="bg-zinc-50/50 border border-zinc-200 rounded-xl pl-4 pr-3 flex items-center focus-within:bg-white focus-within:border-indigo-400 focus-within:ring-4 focus-within:ring-indigo-500/10 transition-all overflow-hidden h-[46px]">
                            <input
                            type="number"
                            name="komisi_persen"
                            id="komisi_persen"
                            className="w-full bg-transparent outline-0 text-zinc-800 font-bold tracking-tight h-full text-right pr-2"
                            placeholder="Persen"
                            min="0"
                            step="1"
                            />
                            <p className="text-[14px] font-bold text-zinc-500 shrink-0">%</p>
                        </div>
                    </label>
                </div>
            </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4 mt-8">
          <Link href="/produk/konsinyasi" className="w-full h-full">
            <button
              type="button"
              className="w-full h-full flex items-center justify-center bg-red-50 text-red-600 hover:bg-red-100 border border-red-100 rounded-xl py-3.5 font-bold transition-colors active:scale-95 text-[15px]"
            >
              Batal Bikin
            </button>
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="w-full bg-gradient-to-br from-[#FFCA40] to-[#f4b81b] text-zinc-900 border border-amber-300 rounded-xl py-3.5 font-extrabold shadow-md shadow-amber-500/20 active:scale-95 transition-all text-[15px] outline-none tracking-tight disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? "Menyimpan..." : "Simpan Toko"}
          </button>
        </div>
      </form>
    </div>
  );
}
