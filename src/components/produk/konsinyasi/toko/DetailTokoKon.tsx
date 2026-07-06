"use client";

import { ChangeEvent, FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  selesaikanTitipan,
  ambilTokoById,
  ambilTitipanPerToko,
  KonsinyasiStore,
  TitipanEntry,
  ubahToko,
} from "@/lib/konsinyasiStorage";
import { useAutoSync } from "@/lib/syncEngine";
import Image from "next/image";

type Props = {
  storeId?: string;
};

export default function DetailTokoKon({ storeId }: Props) {
  const searchParams = useSearchParams();
  const resolvedStoreId = storeId ?? searchParams.get("id") ?? undefined;

  const [formState, setFormState] = useState({
    nama_toko: "",
    lokasi_toko: "",
    pemilik: "",
    kontak: "",
    komisi_nominal: "",
    komisi_persen: "",
  });
  const [isSaving, setIsSaving] = useState(false);
  const [titipanList, setTitipanList] = useState<TitipanEntry[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [currentStore, setCurrentStore] = useState<KonsinyasiStore | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [modalStep, setModalStep] = useState<"form" | "success">("form");
  const [selectedTitipan, setSelectedTitipan] = useState<TitipanEntry | null>(null);
  const [soldInput, setSoldInput] = useState("");
  const [sisaAction, setSisaAction] = useState<"kembali" | "buang">("kembali");
  const [isCompleting, setIsCompleting] = useState(false);
  const { forcePush } = useAutoSync(true);
  const [hasilPenjualan, setHasilPenjualan] = useState<{
    gross: number;
    net: number;
    komisi: number;
  } | null>(null);

  // Fungsi refresh data utama
  const handleReload = () => {
    if (resolvedStoreId) refreshData(resolvedStoreId);
  };

  useEffect(() => {
    // Listener untuk menangkap sinyal sinkronisasi selesai dari cloud
    window.addEventListener("jitu-force-reload-pos", handleReload);
    return () => window.removeEventListener("jitu-force-reload-pos", handleReload);
  }, [resolvedStoreId]);

  const refreshData = (targetId?: string) => {
    if (!targetId) {
      setNotFound(true);
      return;
    }
    const store = ambilTokoById(targetId);
    if (!store) {
      setNotFound(true);
      return;
    }
    setCurrentStore(store);
    setNotFound(false);
    setFormState({
      nama_toko: store.nama_toko,
      lokasi_toko: store.lokasi_toko,
      pemilik: store.pemilik,
      kontak: store.kontak,
      komisi_nominal: store.komisi_nominal != null ? String(store.komisi_nominal) : "",
      komisi_persen: store.komisi_persen != null ? String(store.komisi_persen) : "",
    });
    setTitipanList(ambilTitipanPerToko(targetId));
  };

  useEffect(() => {
    refreshData(resolvedStoreId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resolvedStoreId]);

  const activeTitipan = useMemo(
    () => titipanList.filter((item) => item.status === "aktif"),
    [titipanList]
  );
  const selesaiTitipan = useMemo(
    () => titipanList.filter((item) => item.status === "selesai"),
    [titipanList]
  );

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormState((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!resolvedStoreId) return;
    setIsSaving(true);

    try {
      ubahToko(resolvedStoreId, {
        nama_toko: formState.nama_toko.trim(),
        lokasi_toko: formState.lokasi_toko,
        pemilik: formState.pemilik,
        kontak: formState.kontak,
        komisi_nominal: formState.komisi_nominal
          ? Number(formState.komisi_nominal)
          : null,
        komisi_persen: formState.komisi_persen
          ? Number(formState.komisi_persen)
          : null,
      });

      // AUTO-PUSH
      forcePush().catch(e => console.warn("[SYNC] Store update push failed:", e));

      alert("✅ Data toko diperbarui.");
      refreshData(resolvedStoreId);
    } catch (err) {
      console.error("Gagal memperbarui data toko:", err);
      alert("❌ Tidak bisa menyimpan perubahan.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleOpenCompleteModal = (entry: TitipanEntry) => {
    setSelectedTitipan(entry);
    setSoldInput("");
    setModalStep("form");
    setHasilPenjualan(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setSelectedTitipan(null);
    setSoldInput("");
    setModalStep("form");
    setHasilPenjualan(null);
    setIsCompleting(false);
  };

  const formatCurrency = (value?: number | null) =>
    typeof value === "number"
      ? `Rp${value.toLocaleString("id-ID")}`
      : "-";

  const handleCompleteTitipan = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!selectedTitipan || !resolvedStoreId) return;
    const soldQty = Number(soldInput);
    if (!soldQty || soldQty <= 0) {
      alert("Masukkan jumlah terjual yang valid.");
      return;
    }
    if (soldQty > selectedTitipan.stokTitip) {
      alert("Jumlah terjual tidak boleh melebihi stok titip.");
      return;
    }

    const harga = Number(selectedTitipan.hargaJual ?? 0);
    const gross = harga * soldQty;
    let komisi = 0;
    if (currentStore) {
      if (currentStore.komisi_nominal && currentStore.komisi_nominal > 0) {
        komisi = currentStore.komisi_nominal * soldQty;
      } else if (currentStore.komisi_persen && currentStore.komisi_persen > 0) {
        komisi = Math.round((gross * currentStore.komisi_persen) / 100);
      }
    }
    const net = Math.max(0, gross - komisi);

    const remaining = Math.max(0, selectedTitipan.stokTitip - soldQty);
    const loss = sisaAction === "buang" ? remaining * harga : 0;

    setIsCompleting(true);
    try {
      selesaikanTitipan(selectedTitipan.id, {
        soldQuantity: soldQty,
        grossRevenue: gross,
        netRevenue: net,
        komisiAmount: komisi,
        remainingStockAction: sisaAction,
        lossAmount: loss,
        lossQuantity: sisaAction === "buang" ? remaining : 0,
      });

      // AUTO-PUSH
      forcePush().catch(e => console.warn("[SYNC] Complete consignment push failed:", e));

      setHasilPenjualan({
        gross,
        net,
        komisi,
      });
      setModalStep("success");
      refreshData(resolvedStoreId);
    } catch (err) {
      console.error("Gagal menandai titipan selesai:", err);
      alert("❌ Gagal menyimpan data penjualan.");
    } finally {
      setIsCompleting(false);
    }
  };

  if (notFound) {
    return (
      <div className="bg-white text-sm text-center p-4 rounded-lg shadow-sm">
        <p className="text-red-500 mb-2">Toko tidak ditemukan.</p>
        <Link href="/produk/konsinyasi" className="text-blue-500 underline">
          Kembali ke daftar toko
        </Link>
      </div>
    );
  }

  const titipUrl = resolvedStoreId
    ? `/produk/konsinyasi/toko/titip?id=${resolvedStoreId}`
    : "/produk/konsinyasi";

  return (
    <div className="w-full pb-10 space-y-6">
      <form onSubmit={handleSubmit} className="flex flex-col text-zinc-700 space-y-5">
        {/* Profil Toko */}
        <div className="bg-white p-4 sm:p-5 rounded-[2rem] shadow-sm shadow-zinc-200/40 border border-zinc-100 flex flex-col space-y-4">
            <h3 className="text-[13px] font-extrabold text-zinc-800 border-b border-zinc-100 pb-2 mb-1 flex items-center gap-2">
                <span className="text-amber-500">🏪</span> Ubah Profil Toko
            </h3>

            <label htmlFor="nama_toko" className="flex flex-col space-y-1.5 focus-within:text-amber-600 transition-colors">
                <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-500 ml-1">Nama Toko</span>
                <input
                    type="text"
                    name="nama_toko"
                    id="nama_toko"
                    className="bg-zinc-50/50 border border-zinc-200 rounded-xl px-4 py-3 outline-0 focus:bg-white focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10 text-zinc-800 font-semibold transition-all"
                    placeholder="Masukkan nama toko"
                    value={formState.nama_toko}
                    onChange={handleChange}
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
                    placeholder="Masukkan Lokasi Toko"
                    value={formState.lokasi_toko}
                    onChange={handleChange}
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
                        placeholder="Nama Pemilik Toko"
                        value={formState.pemilik}
                        onChange={handleChange}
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
                        placeholder="Kontak"
                        value={formState.kontak}
                        onChange={handleChange}
                        required
                    />
                </label>
            </div>
        </div>

        {/* Sistem Pembagian Komisi */}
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
                                value={formState.komisi_nominal}
                                onChange={handleChange}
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
                                value={formState.komisi_persen}
                                onChange={handleChange}
                            />
                            <p className="text-[14px] font-bold text-zinc-500 shrink-0">%</p>
                        </div>
                    </label>
                </div>
            </div>
        </div>

        {/* Action Buttons for Form */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <Link href="/produk/konsinyasi" className="w-full h-full">
            <button
              type="button"
              className="w-full h-full flex items-center justify-center bg-zinc-50 text-zinc-600 hover:bg-zinc-100 border border-zinc-200 rounded-xl py-3.5 font-bold transition-colors active:scale-95 text-[14px]"
            >
              Kembali
            </button>
          </Link>
          <button
            type="submit"
            disabled={isSaving}
            className="w-full bg-gradient-to-br from-[#FFCA40] to-[#f4b81b] text-zinc-900 border border-amber-300 rounded-xl py-3.5 font-extrabold shadow-md shadow-amber-500/20 active:scale-95 transition-all text-[14px] outline-none tracking-tight disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? "Menyimpan..." : "Simpan Profil Toko"}
          </button>
        </div>
      </form>

      {/* Pembatas Elegan */}
      <div className="w-full flex items-center justify-center py-2">
        <div className="h-px w-full bg-gradient-to-r from-transparent via-zinc-200 to-transparent"></div>
      </div>

      {/* Titipan Lists Section */}
      <div className="flex flex-col space-y-6">
          {resolvedStoreId && (
            <Link href={titipUrl}>
              <div className="group relative block active:scale-[0.98] transition-all duration-200">
                <div className="absolute inset-0 bg-amber-400 rounded-[2rem] blur-md opacity-40 group-hover:opacity-60 transition-opacity"></div>
                <div className="relative bg-gradient-to-tr from-[#FFCA40] to-[#fce07e] rounded-[2rem] shadow-xl shadow-amber-500/10 p-4 border border-amber-300 flex items-center justify-center space-x-2">
                  <span className="text-xl">📦</span>
                  <p className="font-extrabold text-zinc-900 tracking-tight text-[15px]">Titip Barang Baru +</p>
                </div>
              </div>
            </Link>
          )}

          {/* List Titipan Aktif */}
          <div className="bg-white p-4 sm:p-5 rounded-[2rem] shadow-sm shadow-zinc-200/40 border border-zinc-100 space-y-4">
            <div className="flex items-center space-x-2 border-b border-zinc-100 pb-2">
                <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                </span>
                <p className="text-emerald-600 font-extrabold text-[15px]">Titipan Sedang Berjalan</p>
            </div>

            <div className="space-y-4">
            {activeTitipan.length === 0 ? (
              <div className="bg-zinc-50 border border-zinc-100 rounded-xl p-4 text-center">
                <p className="text-zinc-500 text-[13px] font-medium">Brakas masih kosong, belum ada barang titipan.</p>
              </div>
            ) : (
              activeTitipan.map((item) => (
                <div key={item.id} className="flex bg-white border border-zinc-100 hover:border-amber-100 shadow-sm shadow-zinc-200/20 rounded-xl p-3 space-x-4 transition-all hover:shadow-md">
                  <div className="w-20 sm:w-24 relative h-20 sm:h-24 rounded-xl overflow-hidden shrink-0 border border-zinc-100 shadow-sm">
                    <Image src="/assets/image/ubi-ungu.jpg" alt="produk" fill className="object-cover" />
                  </div>
                  <div className="flex flex-col justify-between w-full py-0.5">
                    <div>
                        <p className="font-extrabold text-zinc-800 text-[14px] leading-tight mb-1">{item.produkNama}</p>
                        <div className="flex items-center text-[12px] font-medium text-zinc-500 mb-0.5">
                            <span className="w-4 inline-block text-center mr-1">📦</span>Sisa Stok: <b className="text-zinc-800 ml-1">{item.stokTitip - (item.soldQuantity || 0)} pcs</b>
                        </div>
                        <div className="flex items-center text-[11px] text-zinc-400">
                            <span className="w-4 inline-block text-center mr-1">Tgl:</span>{item.estimasi}
                        </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleOpenCompleteModal(item)}
                      className="mt-2 w-full active:scale-95 transition-transform text-[12px] font-bold text-white bg-gradient-to-r from-emerald-400 to-emerald-500 border border-emerald-400 shadow-sm shadow-emerald-500/20 rounded-lg py-1.5 flex items-center justify-center space-x-1"
                    >
                      <span>Bayar / Hitung Penjualan</span>
                    </button>
                  </div>
                </div>
              ))
            )}
            </div>
          </div>

          {/* List Titipan Selesai */}
          <div className="bg-zinc-50 p-4 sm:p-5 rounded-[2rem] border border-zinc-200 space-y-4">
            <div className="flex items-center space-x-2 border-b border-zinc-200/80 pb-2">
                <span className="relative flex h-3 w-3">
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-zinc-400"></span>
                </span>
                <p className="text-zinc-600 font-extrabold text-[15px]">Riwayat Titipan Selesai</p>
            </div>

            {selesaiTitipan.length === 0 ? (
              <p className="text-zinc-400 text-center text-[13px] font-medium py-2">Belum ada riwayat laku.</p>
            ) : (
              <div className="space-y-3">
              {selesaiTitipan.map((item) => (
                <div key={item.id} className="flex bg-white rounded-xl p-3 border border-zinc-200 shadow-sm space-x-3 opacity-90">
                  <div className="w-16 relative h-16 rounded-xl overflow-hidden shrink-0 grayscale opacity-80">
                    <Image src="/assets/image/ubi-ungu.jpg" alt="produk" fill className="object-cover" />
                  </div>
                  <div className="flex flex-col w-full">
                    <p className="font-bold text-zinc-700 text-[13px] leading-tight mb-1">{item.produkNama}</p>
                    
                    <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-[11px] text-zinc-500 mb-2">
                        {item.soldQuantity != null && <div>Telah Laku: <b className="text-zinc-700">{item.soldQuantity}</b></div>}
                        {item.remainingStock != null && <div>Dikembalikan: <b className="text-zinc-700">{item.remainingStock}</b></div>}
                        <div className="col-span-2 text-[10px] text-zinc-400">Tgl: {item.estimasi}</div>
                    </div>

                    <div className="bg-zinc-50 rounded bg-opacity-50 p-1.5 flex flex-col space-y-0.5 text-[11px]">
                        {item.komisiAmount != null && (
                            <div className="flex justify-between w-full">
                                <span className="text-zinc-500">Bayar Komisi:</span>
                                <span className="font-medium text-orange-500">{formatCurrency(item.komisiAmount)}</span>
                            </div>
                        )}
                        {item.netRevenue != null && (
                            <div className="flex justify-between w-full border-t border-zinc-200 pt-0.5 mt-0.5">
                                <span className="font-bold text-zinc-600 text-[12px]">Total Masuk (+):</span>
                                <span className="font-extrabold text-emerald-600 text-[12px]">{formatCurrency(item.netRevenue)}</span>
                            </div>
                        )}
                    </div>
                  </div>
                </div>
              ))}
              </div>
            )}
          </div>
      </div>

      {modalOpen && selectedTitipan && (
        <div className="fixed inset-0 text-zinc-700 bg-black/50 backdrop-blur-md flex items-center justify-center z-50 px-5 pb-6 animate-in fade-in duration-200">
          <div className="bg-white w-full max-w-sm rounded-[2rem] shadow-2xl overflow-hidden p-1 flex flex-col scale-100 animate-in zoom-in-95 duration-200">
            {modalStep === "form" && (
              <div className="bg-white rounded-2xl p-5">
                <div className="flex justify-between items-center mb-4">
                  <p className="font-extrabold text-[16px] text-zinc-800">Hitung & Bayaran 💰</p>
                  <button
                    type="button"
                    onClick={closeModal}
                    className="w-8 h-8 flex items-center justify-center bg-zinc-100 text-zinc-500 hover:text-red-500 rounded-full transition-colors font-bold"
                  >
                    ✕
                  </button>
                </div>

                <div className="bg-amber-50 border border-amber-100 rounded-xl p-3.5 space-y-1 mb-5">
                  <p className="text-[13px] text-amber-800 font-bold mb-2 border-b border-amber-200 pb-1">{selectedTitipan.produkNama}</p>
                  <div className="flex justify-between text-[12px] text-amber-700">
                      <span>Total Stok Titip:</span>
                      <strong className="text-[14px]">{selectedTitipan.stokTitip} Pcs</strong>
                  </div>
                  <div className="flex justify-between text-[11px] text-amber-600/80">
                      <span>{selectedTitipan.estimasi}</span>
                  </div>
                </div>

                <form onSubmit={handleCompleteTitipan} className="space-y-5">
                  <label className="flex flex-col space-y-2 focus-within:text-emerald-600 transition-colors">
                    <span className="text-[12px] font-bold uppercase tracking-widest text-zinc-500 ml-1">Laku Berapa Pcs?</span>
                    <div className="bg-zinc-50 border border-zinc-200 focus-within:bg-white focus-within:border-emerald-400 focus-within:ring-4 focus-within:ring-emerald-500/10 rounded-xl px-4 flex items-center transition-all overflow-hidden h-[54px]">
                        <input
                        type="number"
                        min={0}
                        max={selectedTitipan.stokTitip}
                        className="bg-transparent w-full text-zinc-800 outline-0 font-extrabold text-lg text-center"
                        placeholder="0"
                        value={soldInput}
                        onChange={(ev) => setSoldInput(ev.target.value)}
                        />
                    </div>
                  </label>

                  {/* Opsi Sisa Stok (Hanya jika ada sisa) */}
                  {Number(soldInput || 0) > 0 && Number(soldInput || 0) < selectedTitipan.stokTitip && (
                      <div className="bg-zinc-50 border border-zinc-200 rounded-2xl p-4 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
                        <p className="text-[11px] font-black uppercase tracking-widest text-zinc-400 ml-1">Penanganan Sisa ({selectedTitipan.stokTitip - Number(soldInput || 0)} Pcs)</p>
                        
                        <div className="grid grid-cols-2 gap-3">
                          <button
                            type="button"
                            onClick={() => setSisaAction("kembali")}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${sisaAction === 'kembali' ? 'bg-blue-50 border-blue-500 text-blue-700 shadow-sm' : 'bg-white border-zinc-100 text-zinc-500 opacity-60'}`}
                          >
                            <span className="text-lg">🎒</span>
                            <span className="text-[10px] font-black uppercase mt-1">Balikin ke Induk</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setSisaAction("buang")}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border-2 transition-all ${sisaAction === 'buang' ? 'bg-rose-50 border-rose-500 text-rose-700 shadow-sm' : 'bg-white border-zinc-100 text-zinc-500 opacity-60'}`}
                          >
                            <span className="text-lg">🗑️</span>
                            <span className="text-[10px] font-black uppercase mt-1">Buang (Rugi)</span>
                          </button>
                        </div>
                        
                        <p className="text-[10px] text-center font-medium text-zinc-400 italic leading-relaxed">
                          {sisaAction === "kembali" 
                            ? "*Sisa barang akan otomatis masuk kembali ke stok POS Anda." 
                            : "*Sisa barang akan dianggap kerugian dan tidak masuk stok."}
                        </p>
                      </div>
                    )}

                  <button
                    type="submit"
                    disabled={isCompleting}
                    className="w-full bg-gradient-to-r from-emerald-400 to-emerald-500 text-zinc-900 border border-emerald-300 shadow-lg shadow-emerald-500/30 rounded-xl py-3.5 font-extrabold text-[15px] active:scale-95 transition-all disabled:opacity-60"
                  >
                    {isCompleting ? "Memproses..." : "Konfirmasi & Hitung"}
                  </button>
                </form>
              </div>
            )}

            {modalStep === "success" && hasilPenjualan && (
              <div className="bg-white rounded-2xl p-6 space-y-6 text-center">
                <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 flex items-center justify-center -mt-2 border-4 border-white shadow-lg">
                  <div className="animate-ping absolute w-16 h-16 rounded-full bg-emerald-200 opacity-50"></div>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={3} stroke="currentColor" className="w-8 h-8 text-emerald-600 z-10">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </div>

                <div>
                  <h3 className="font-extrabold text-[18px] text-zinc-800 mb-1">Berhasil Diselesaikan!</h3>
                  <p className="text-[12px] text-zinc-500">Detail rincian tagihan toko & pendapatanmu.</p>
                  
                  {/* Digital Receipt / Struk */}
                  <div className="text-left text-[12px] bg-[url('/assets/image/receipt-bg.png')] bg-zinc-50 rounded-xl p-4 mt-5 space-y-2 border border-zinc-200 shadow-inner relative overflow-hidden">
                    <div className="absolute -left-2 top-1/2 w-4 h-4 bg-white rounded-full"></div>
                    <div className="absolute -right-2 top-1/2 w-4 h-4 bg-white rounded-full"></div>
                    <div className="absolute left-2 right-2 top-1/2 h-0 border-t border-dashed border-zinc-300"></div>

                    <div className="flex justify-between w-full pb-3 text-zinc-600">
                        <span>Ongkos Komisi Toko</span>
                        <strong className="text-orange-600">{formatCurrency(hasilPenjualan.komisi)}</strong>
                    </div>

                    {/* Tampilkan Kerugian jika ada */}
                    {selectedTitipan.stokTitip - Number(soldInput) > 0 && sisaAction === "buang" && (
                        <div className="flex justify-between w-full pb-3 text-zinc-600 border-t border-zinc-100 pt-3">
                            <span className="flex items-center gap-1.5 font-bold text-rose-500">
                                🗑️ Kerugian (Dibuang)
                            </span>
                            <strong className="text-rose-600">-{formatCurrency((selectedTitipan.stokTitip - Number(soldInput)) * Number(selectedTitipan.hargaJual || 0))}</strong>
                        </div>
                    )}

                    <div className="flex items-center justify-between w-full pt-4 border-t border-dashed border-zinc-300">
                        <span className="font-extrabold text-zinc-800 text-[14px]">Uang Masuk ke JITU</span>
                        <strong className="text-[18px] leading-none font-black text-emerald-600">{formatCurrency(hasilPenjualan.net)}</strong>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closeModal}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl py-3.5 font-bold shadow-md active:scale-95 transition-all text-[14px]"
                >
                  Tutup & Kembali
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
