"use client";

import { useEffect, useMemo, useState } from "react";
import { ambilSemuaTitipan, ambilTokoById, TitipanEntry } from "@/lib/konsinyasiStorage";

type TabLaporan = "keuangan" | "penjualan";
type ModeLaporan = "kasir" | "konsinyasi";
type TransaksiPOS = {
  id: number;
  items: { id: number; nama_produk: string; harga_jual: number; qty: number; kategori?: string }[];
  subtotal: number;
  totalItems: number;
  paymentMethod: string;
  created_at: string;
};

type RingkasanKeuangan = {
  pendapatan: number;
  pengeluaran: number;
  keuntungan: number;
  kerugian: number;
};

type RingkasanPenjualan = {
  transaksi: number;
  produkTerjual: number;
};

type ProdukDetail = {
  nama: string;
  soldQty: number;
  lossQty: number;
  netRevenue: number;
  lossAmount: number;
};

type StoreDetail = {
  id: string;
  nama: string;
  totalNilai: number;
  products: ProdukDetail[];
};

const formatRupiah = (nilai: number) => `Rp${Number(nilai || 0).toLocaleString("id-ID")}`;

function gunakanTitipanSelesai(titipan: TitipanEntry[]) {
  const unik = new Map<string, TitipanEntry>();
  titipan.forEach(item => {
    if (item.status === "selesai") {
      // Gunakan kombinasi Store + Produk + Qty Awal sebagai key jika ID duplikat
      const key = `${item.id}-${item.storeId}-${item.product_code}-${item.stokTitip}`;
      // Jika ada duplikat, ambil yang paling baru di-update
      const existing = unik.get(key);
      if (!existing || (new Date(item.updated_at).getTime() > new Date(existing.updated_at).getTime())) {
        unik.set(key, item);
      }
    }
  });
  return Array.from(unik.values());
}

function pakaiKategori(t: TitipanEntry) {
  return t.kategori?.trim() || "Tanpa Kategori";
}

function bacaTransaksiPOS(): TransaksiPOS[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem("jitu_pos_transactions");
    return raw ? (JSON.parse(raw) as TransaksiPOS[]) : [];
  } catch (err) {
    console.error("Gagal membaca transaksi POS:", err);
    return [];
  }
}

export default function LaporanKasir({ mode = "kasir" }: { mode?: ModeLaporan }) {
  const [tabAktif, setTabAktif] = useState<TabLaporan>("keuangan");
  const [titipan, setTitipan] = useState<TitipanEntry[]>([]);
  const [transaksiPOS, setTransaksiPOS] = useState<TransaksiPOS[]>([]);
  const [mulai, setMulai] = useState("");
  const [selesai, setSelesai] = useState("");
  const [expandedStoreId, setExpandedStoreId] = useState<string | null>(null);

  useEffect(() => {
    if (mode === "konsinyasi") {
      setTitipan(ambilSemuaTitipan());
    } else {
      setTransaksiPOS(bacaTransaksiPOS());
    }
  }, [mode]);

  const titipanSelesai = useMemo(() => gunakanTitipanSelesai(titipan), [titipan]);

  const dalamRentang = (tanggalIso?: string) => {
    if (!tanggalIso) return true;
    const ts = new Date(tanggalIso).getTime();
    if (Number.isNaN(ts)) return true;
    const tsMulai = mulai ? new Date(mulai).getTime() : null;
    const tsSelesai = selesai ? new Date(`${selesai}T23:59:59`).getTime() : null;
    if (tsMulai && ts < tsMulai) return false;
    if (tsSelesai && ts > tsSelesai) return false;
    return true;
  };

  const dataTransaksiKasir = useMemo(() => {
    if (mode !== "kasir") return [];
    return transaksiPOS.filter((trx) => dalamRentang(trx.created_at));
  }, [mode, transaksiPOS, mulai, selesai]);

  const titipanTerfilter = useMemo(() => {
    if (mode !== "konsinyasi") return [];
    return titipanSelesai.filter((t) => dalamRentang(t.updated_at || t.created_at));
  }, [mode, titipanSelesai, mulai, selesai]);

  const ringkasanKeuangan: RingkasanKeuangan = useMemo(() => {
    if (mode === "kasir") {
      const pendapatan = dataTransaksiKasir.reduce((sum, trx) => sum + (trx.subtotal || 0), 0);
      const pengeluaran = 0;
      const keuntungan = pendapatan;
      const kerugian = 0;
      return { pendapatan, pengeluaran, keuntungan, kerugian };
    }
    const pendapatan = titipanTerfilter.reduce((sum, item) => sum + (item.grossRevenue ?? 0), 0);
    const pengeluaran = titipanTerfilter.reduce((sum, item) => sum + (item.komisiAmount ?? 0), 0);
    const keuntungan = titipanTerfilter.reduce(
      (sum, item) =>
        sum +
        (item.netRevenue ?? Math.max(0, (item.grossRevenue ?? 0) - (item.komisiAmount ?? 0))),
      0
    );
    const kerugian = titipanTerfilter.reduce((sum, item: TitipanEntry) => {
      return sum + (item.lossAmount ?? 0);
    }, 0);
    return { pendapatan, pengeluaran, keuntungan, kerugian };
  }, [titipanTerfilter, dataTransaksiKasir, mode]);

  const ringkasanPenjualan: RingkasanPenjualan = useMemo(() => {
    if (mode === "kasir") {
      const produkTerjual = dataTransaksiKasir.reduce(
        (sum, trx) => sum + (trx.totalItems ?? 0),
        0
      );
      return { transaksi: dataTransaksiKasir.length, produkTerjual };
    }
    const produkTerjual = titipanTerfilter.reduce((sum, item) => sum + (item.soldQuantity ?? 0), 0);
    return { transaksi: titipanTerfilter.length, produkTerjual };
  }, [titipanTerfilter, dataTransaksiKasir, mode]);

  const grafikBulan = useMemo(() => {
    const perBulan: Record<string, { pemasukan: number; pengeluaran: number }> = {};
    if (mode === "kasir") {
      dataTransaksiKasir.forEach((trx) => {
        const label = new Date(trx.created_at).toLocaleString("id-ID", { month: "short" });
        if (!perBulan[label]) perBulan[label] = { pemasukan: 0, pengeluaran: 0 };
        perBulan[label].pemasukan += trx.subtotal ?? 0;
      });
    } else {
      titipanTerfilter.forEach((item) => {
        const label = new Date(item.updated_at || item.created_at).toLocaleString("id-ID", { month: "short" });
        if (!perBulan[label]) perBulan[label] = { pemasukan: 0, pengeluaran: 0 };
        perBulan[label].pemasukan += item.netRevenue ?? 0;
        perBulan[label].pengeluaran += item.komisiAmount ?? 0;
      });
    }
    const monthOrder = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
    return monthOrder
      .map((label) => {
        const found = perBulan[label];
        return found ? { label, ...found } : null;
      })
      .filter((v): v is { label: string; pemasukan: number; pengeluaran: number } => Boolean(v));
  }, [titipanTerfilter, dataTransaksiKasir, mode]);

  const grafikKategori = useMemo(() => {
    const hasil: Record<string, number> = {};
    if (mode === "kasir") {
      dataTransaksiKasir.forEach((trx) => {
        trx.items.forEach((itm) => {
          const key = itm.kategori?.trim() || "Tanpa Kategori";
          hasil[key] = (hasil[key] || 0) + (itm.qty ?? 0);
        });
      });
    } else {
      titipanTerfilter.forEach((item) => {
        const key = ambilTokoById(item.storeId)?.nama_toko || "Tanpa Toko";
        hasil[key] = (hasil[key] || 0) + (item.soldQuantity ?? 0);
      });
    }
    return Object.entries(hasil);
  }, [titipanTerfilter, dataTransaksiKasir, mode]);

  const listRingkasanKategori = useMemo(() => {
    if (mode === "kasir") {
      const hasil: Record<string, number> = {};
      dataTransaksiKasir.forEach((trx) => {
        trx.items.forEach((itm) => {
          const key = itm.kategori?.trim() || "Tanpa Kategori";
          const jumlah = tabAktif === "keuangan" ? (itm.qty ?? 0) * (itm.harga_jual ?? 0) : itm.qty ?? 0;
          hasil[key] = (hasil[key] || 0) + jumlah;
        });
      });
      return Object.entries(hasil).map(([label, totalNilai]) => ({ id: label, nama: label, totalNilai, products: [] }));
    } else {
      const groups: Record<string, StoreDetail> = {};
      titipanTerfilter.forEach((item) => {
        const storeId = item.storeId;
        const toko = ambilTokoById(storeId);
        const storeName = toko?.nama_toko || "Tanpa Toko";
        if (!groups[storeId]) {
          groups[storeId] = { id: storeId, nama: storeName, totalNilai: 0, products: [] };
        }
        
        const nilaiItem = tabAktif === "keuangan" ? item.netRevenue ?? 0 : item.soldQuantity ?? 0;
        groups[storeId].totalNilai += nilaiItem;

        // Cari apakah produk sudah ada di list detail toko ini
        let pDetail = groups[storeId].products.find(p => p.nama === (item.produkNama || "Produk"));
        if (!pDetail) {
          pDetail = { nama: item.produkNama || "Produk", soldQty: 0, lossQty: 0, netRevenue: 0, lossAmount: 0 };
          groups[storeId].products.push(pDetail);
        }
        pDetail.soldQty += (item.soldQuantity || 0);
        pDetail.lossQty += (item.lossQuantity || 0);
        pDetail.netRevenue += (item.netRevenue || 0);
        pDetail.lossAmount += (item.lossAmount || 0);
      });
      return Object.values(groups);
    }
  }, [titipanTerfilter, dataTransaksiKasir, tabAktif, mode]);

  const adaData = mode === "kasir" ? dataTransaksiKasir.length > 0 : titipanTerfilter.length > 0;

  return (
    <div className="w-full flex flex-col space-y-5 pb-10">
      
      {/* Segmented Control Navigasi */}
      <div className="bg-zinc-100/80 p-1.5 rounded-[1.25rem] flex relative shadow-inner border border-zinc-200/50">
        <button
            type="button"
            onClick={() => setTabAktif("keuangan")}
            className={`flex-1 py-2.5 rounded-xl text-center transition-all duration-300 ${
            tabAktif === "keuangan" ? "bg-white shadow-sm shadow-zinc-200/50 border border-zinc-200/80 text-amber-600 font-extrabold cursor-default" : "text-zinc-500 font-bold active:scale-95 hover:bg-zinc-200/50"
            }`}
        >
            <span className="text-[13px] tracking-wide">Laporan Keuangan</span>
        </button>
        <button
            type="button"
            onClick={() => setTabAktif("penjualan")}
            className={`flex-1 py-2.5 rounded-xl text-center transition-all duration-300 ${
            tabAktif === "penjualan" ? "bg-white shadow-sm shadow-zinc-200/50 border border-zinc-200/80 text-amber-600 font-extrabold cursor-default" : "text-zinc-500 font-bold active:scale-95 hover:bg-zinc-200/50"
            }`}
        >
            <span className="text-[13px] tracking-wide">Ringkasan Penjualan</span>
        </button>
      </div>

      {/* Date Picker Pintar */}
      <div className="bg-white rounded-[2rem] p-5 border border-zinc-100 shadow-sm shadow-zinc-200/20 flex flex-col space-y-3">
        <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
            <svg className="w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="text-[13px] font-extrabold text-zinc-700">Filter Priode Laporan</p>
        </div>
        
        <div className="flex items-center justify-between gap-3">
            <label className="flex flex-col w-full focus-within:text-amber-600 transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1 ml-1">Tanggal Mulai</span>
                <div className="bg-zinc-50/80 border border-zinc-200/60 rounded-xl px-3 py-2.5 h-[42px] flex items-center focus-within:bg-white focus-within:border-amber-300 focus-within:ring-4 focus-within:ring-amber-500/10 transition-all">
                    <input type="date" value={mulai} onChange={(e) => setMulai(e.target.value)} className="w-full bg-transparent outline-none text-[12px] font-bold text-zinc-700" />
                </div>
            </label>
            <span className="text-zinc-300 font-bold mt-4">—</span>
            <label className="flex flex-col w-full focus-within:text-amber-600 transition-colors">
                <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1 ml-1">Tanggal Akhir</span>
                <div className="bg-zinc-50/80 border border-zinc-200/60 rounded-xl px-3 py-2.5 h-[42px] flex items-center focus-within:bg-white focus-within:border-amber-300 focus-within:ring-4 focus-within:ring-amber-500/10 transition-all">
                    <input type="date" value={selesai} onChange={(e) => setSelesai(e.target.value)} className="w-full bg-transparent outline-none text-[12px] font-bold text-zinc-700" />
                </div>
            </label>
        </div>
      </div>

      {/* Kartu Ringkasan */}
      {tabAktif === "keuangan" ? (
        <div className="grid grid-cols-2 gap-3">
          <KartuStat judul="Total Pendapatan" nilai={formatRupiah(ringkasanKeuangan.pendapatan)} bold />
          <KartuStat judul="Total Pengeluaran" nilai={formatRupiah(ringkasanKeuangan.pengeluaran)} />
          <KartuStat judul="Total Keuntungan" nilai={formatRupiah(ringkasanKeuangan.keuntungan)} bold />
          <KartuStat judul="Total Kerugian" nilai={formatRupiah(ringkasanKeuangan.kerugian)} />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <KartuStat judul="Jumlah Transaksi" nilai={ringkasanPenjualan.transaksi.toString()} bold />
          <KartuStat judul="Total Produk Terjual" nilai={ringkasanPenjualan.produkTerjual.toString()} bold />
        </div>
      )}

      {/* Grid untuk Grafik & Rincian di PC */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 md:gap-4 items-start">
        {/* Grafik */}
        <div className="bg-white rounded-[2rem] shadow-sm border border-zinc-100 p-5 space-y-4 md:col-span-2">
        <div className="flex items-center gap-2 border-b border-zinc-100 pb-2">
            <svg className="w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
            </svg>
            <p className="text-[13px] font-extrabold text-zinc-700">
                {mode === "konsinyasi" ? "Grafik Kinerja Toko" : tabAktif === "keuangan" ? "Pergerakan Finansial Kasir" : "Kontribusi Kategori Penjualan"}
            </p>
        </div>
        
        {adaData ? (
          tabAktif === "keuangan" ? (
            <GrafikBar data={grafikBulan} />
          ) : (
            <GrafikDonut data={grafikKategori} />
          )
        ) : (
          <div className="bg-zinc-50 rounded-xl p-6 text-center border border-zinc-100">
            <p className="text-[12px] font-medium text-zinc-400">Belum ada rekam jejak transaksi pada masa ini.</p>
          </div>
        )}
      </div>

      {/* Rincian Tabel List */}
      <div className="bg-white rounded-[2rem] shadow-sm border border-zinc-100 overflow-hidden md:col-span-1">
        <div className="bg-zinc-50/80 border-b border-zinc-100 px-4 py-3 text-[13px] font-extrabold text-zinc-700 flex items-center gap-2">
            <svg className="w-4 h-4 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 10h16M4 14h16M4 18h16" />
            </svg>
            Rincian Analitik
        </div>
        
        <div className="grid grid-cols-2 text-[11px] font-bold text-zinc-400 uppercase tracking-widest px-4 py-2.5 border-b border-zinc-100 shadow-[inset_0_1px_3px_rgba(0,0,0,0.02)] bg-white">
          <span>{mode === "konsinyasi" ? "Nama Mitra Toko" : "Label Kategori"}</span>
          <span className="text-right">{tabAktif === "keuangan" ? "Total Laba Bersih" : "Jumlah Rincian"}</span>
        </div>
        
        <div className="text-[13px] text-zinc-700 flex flex-col">
          {listRingkasanKategori.length === 0 ? (
            <p className="px-5 py-6 text-[12px] font-medium text-center text-zinc-400">Tidak ada rincian yang tersedia sejauh ini.</p>
          ) : (
            listRingkasanKategori.map((group, index) => {
              const isExpanded = expandedStoreId === group.id;
              return (
                <div key={group.id} className={`${index !== listRingkasanKategori.length - 1 ? 'border-b border-zinc-100' : ''}`}>
                  <button 
                    onClick={() => mode === "konsinyasi" && setExpandedStoreId(isExpanded ? null : group.id)}
                    className={`w-full flex items-center justify-between px-4 py-4 hover:bg-zinc-50 transition-all ${isExpanded ? 'bg-amber-50/30' : ''}`}
                  >
                    <div className="flex items-center gap-2.5">
                      {mode === "konsinyasi" && (
                        <svg className={`w-3.5 h-3.5 text-zinc-400 transition-transform duration-300 ${isExpanded ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                      )}
                      <span className="font-bold text-zinc-600 truncate">{group.nama}</span>
                    </div>
                    <span className="font-black text-zinc-800 shrink-0">
                      {tabAktif === "keuangan" ? formatRupiah(group.totalNilai) : `${group.totalNilai} Pcs`}
                    </span>
                  </button>

                  {/* Dropdown Detail Produk */}
                  {isExpanded && mode === "konsinyasi" && (
                    <div className="bg-zinc-50/50 px-4 pb-4 pt-1 flex flex-col space-y-2.5 animate-in slide-in-from-top-2 duration-300">
                      {group.products.map((p, idx) => (
                        <div key={idx} className="bg-white border border-zinc-100 rounded-xl p-3 shadow-sm flex flex-col space-y-2">
                           <div className="flex justify-between items-center">
                              <span className="text-[12px] font-extrabold text-zinc-700">{p.nama}</span>
                              <span className="text-[10px] bg-zinc-100 text-zinc-500 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">Detail Produk</span>
                           </div>
                           <div className="grid grid-cols-2 gap-2">
                              {/* Indikator Laba */}
                              <div className="bg-emerald-50/50 border border-emerald-100/50 rounded-lg p-2">
                                <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-tighter mb-0.5">Penjualan Laku</p>
                                <div className="flex justify-between items-baseline">
                                  <span className="text-[12px] font-black text-emerald-700">{p.soldQty} Pcs</span>
                                  {tabAktif === "keuangan" && <span className="text-[10px] font-bold text-emerald-600">+{formatRupiah(p.netRevenue)}</span>}
                                </div>
                              </div>
                              {/* Indikator Rugi */}
                              <div className={`rounded-lg p-2 border transition-all ${p.lossQty > 0 ? 'bg-rose-50 border-rose-100' : 'bg-zinc-50/50 border-zinc-100 opacity-40'}`}>
                                <p className={`text-[9px] font-bold uppercase tracking-tighter mb-0.5 ${p.lossQty > 0 ? 'text-rose-600' : 'text-zinc-400'}`}>Kerugian/Buang</p>
                                <div className="flex justify-between items-baseline">
                                  <span className={`text-[12px] font-black ${p.lossQty > 0 ? 'text-rose-700' : 'text-zinc-500'}`}>{p.lossQty} Pcs</span>
                                  {tabAktif === "keuangan" && <span className={`text-[10px] font-bold ${p.lossQty > 0 ? 'text-rose-600' : 'text-zinc-400'}`}>-{formatRupiah(p.lossAmount)}</span>}
                                </div>
                              </div>
                           </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
      </div>
    </div>
  );
}

function KartuStat({ judul, nilai, bold }: { judul: string; nilai: string; bold?: boolean }) {
  const isPositive = judul.includes("Pendapatan") || judul.includes("Keuntungan") || judul.includes("Penjualan") || judul.includes("Transaksi");
  const colorClass = isPositive ? "text-emerald-600" : "text-rose-600";
  const bgClass = isPositive ? "bg-emerald-50/40" : "bg-rose-50/40";
  const borderClass = isPositive ? "border-emerald-100" : "border-rose-100";
  
  return (
    <div className={`border shadow-sm rounded-2xl p-4 flex flex-col justify-center space-y-1.5 ${bgClass} ${borderClass}`}>
      <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest">{judul}</p>
      <p className={`tracking-tight leading-none ${bold ? "font-black text-[18px]" : "font-extrabold text-[15px]"} ${colorClass}`}>{nilai}</p>
    </div>
  );
}

function GrafikBar({ data }: { data: { label: string; pemasukan: number; pengeluaran: number }[] }) {
  const chartWidth = 320;
  const chartHeight = 220;
  const paddingLeft = 50;
  const paddingBottom = 24;
  const max = Math.max(...data.map((v) => Math.max(v.pemasukan, v.pengeluaran)), 1);
  const barAreaWidth = chartWidth - paddingLeft - 10;
  const barWidth = data.length ? Math.max(14, Math.min(26, (barAreaWidth / data.length) * 0.4)) : 20;
  const ticks = 4;
  const tickValues = Array.from({ length: ticks + 1 }, (_, i) => Math.round((max / ticks) * i));

  return (
    <div className="bg-zinc-50/80 rounded-xl p-4 border border-zinc-100/80">
      <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full drop-shadow-sm">
        {tickValues.map((val, idx) => {
          const y = chartHeight - paddingBottom - (val / max) * (chartHeight - paddingBottom - 10);
          return (
            <g key={idx}>
              <line x1={paddingLeft} x2={chartWidth - 5} y1={y} y2={y} stroke="#f4f4f5" strokeWidth="1" />
              <text x={paddingLeft - 8} y={y + 3} textAnchor="end" fontSize="9" fontWeight="bold" fill="#a1a1aa">
                {val.toLocaleString("id-ID")}
              </text>
            </g>
          );
        })}

        {data.map((item, idx) => {
          const slot = barAreaWidth / data.length;
          const x = paddingLeft + idx * slot + (slot - barWidth * 2 - 4) / 2;
          const areaHeight = chartHeight - paddingBottom - 10;
          const hPemasukan = (item.pemasukan / max) * areaHeight;
          const hPengeluaran = (item.pengeluaran / max) * areaHeight;
          return (
            <g key={item.label}>
              <rect
                x={x}
                y={chartHeight - paddingBottom - hPemasukan}
                width={barWidth}
                height={hPemasukan}
                rx="3"
                fill="#10b981"
              />
              <rect
                x={x + barWidth + 4}
                y={chartHeight - paddingBottom - hPengeluaran}
                width={barWidth}
                height={hPengeluaran}
                rx="3"
                fill="#fda4af"
              />
              <text
                x={x + barWidth}
                y={chartHeight - paddingBottom + 16}
                textAnchor="middle"
                fontSize="9"
                fontWeight="bold"
                fill="#71717a"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex items-center justify-center gap-6 mt-4 text-[11px] font-bold text-zinc-500 uppercase tracking-wider">
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-emerald-500 shadow-sm" />
          Pemasukan
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3.5 h-3.5 rounded bg-rose-300 shadow-sm" />
          Pengeluaran
        </span>
      </div>
    </div>
  );
}

function GrafikDonut({ data }: { data: [string, number][] }) {
  const total = data.reduce((sum, [, val]) => sum + val, 0) || 1;
  const warna = ["#10b981", "#f59e0b", "#3b82f6", "#8b5cf6", "#ec4899", "#14b8a6", "#f43f5e", "#d946ef"];

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6 py-2">
      <div className="relative w-36 h-36 shrink-0 drop-shadow-sm mx-auto">
        <svg viewBox="0 0 42 42" className="w-full h-full transform -rotate-90">
          <circle cx="21" cy="21" r="15.9155" fill="transparent" stroke="#f4f4f5" strokeWidth="6" />
          {data.map(([_, value], idx) => {
            const startPercent = data.slice(0, idx).reduce((sum, [, val]) => sum + val, 0) / total;
            const sizePercent = value / total;
            const dashArray = `${sizePercent * 100} ${100 - sizePercent * 100}`;
            const dashOffset = 100 - startPercent * 100;
            return (
              <circle
                key={idx}
                cx="21"
                cy="21"
                r="15.9155"
                fill="transparent"
                stroke={warna[idx % warna.length]}
                strokeWidth="6"
                strokeDasharray={dashArray}
                strokeDashoffset={dashOffset}
                strokeLinecap="round"
                className="transition-all duration-500"
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex items-center justify-center flex-col">
            <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest leading-tight">Total</span>
            <span className="font-black text-[15px] text-zinc-800 leading-none">{total}</span>
        </div>
      </div>
      <div className="w-full grid grid-cols-2 sm:grid-cols-1 gap-2.5 border-t sm:border-t-0 border-zinc-100 pt-5 sm:pt-0 mt-2 sm:mt-0">
        {data.map(([label, value], idx) => (
          <div key={label} className="flex items-start justify-between text-[12px] bg-zinc-50 border border-zinc-100 p-2 rounded-lg">
            <div className="flex items-center gap-2 max-w-[70%]">
              <span className="w-2.5 h-2.5 rounded-full shrink-0 shadow-sm" style={{ backgroundColor: warna[idx % warna.length] }} />
              <span className="text-zinc-600 font-semibold truncate leading-tight">{label}</span>
            </div>
            <span className="font-extrabold text-zinc-800 shrink-0">
              {Math.round((value / total) * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

