"use client";

import { useState } from "react";

export default function ResultsAI() {
    return (
        <div className="w-full flex flex-col p-6 space-y-6 animate-in fade-in slide-in-from-bottom-10 duration-1000">
            {/* Header Result */}
            <div className="text-center pb-4">
                <div className="inline-flex items-center gap-2 bg-emerald-500/10 text-emerald-600 px-4 py-2 rounded-full mb-3">
                    <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                    <span className="text-[10px] font-black uppercase tracking-widest">Analisis Selesai</span>
                </div>
                <h3 className="text-xl font-black text-zinc-900">Strategi Bisnis Anda</h3>
                <p className="text-sm font-semibold text-zinc-400">Hasil olahan AI JITU berdasarkan data histori</p>
            </div>

            {/* Analysis Grid */}
            <div className="grid grid-cols-1 gap-6 pb-20">
                
                {/* Card: Rekomendasi Pasar */}
                <div className="bg-white rounded-[32px] p-7 shadow-[0_15px_45px_rgba(0,0,0,0.04)] border border-zinc-100 space-y-4 hover:shadow-xl hover:scale-[1.02] transition-all duration-500 group">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-blue-500/10 flex items-center justify-center rounded-[18px] text-2xl group-hover:bg-blue-500/20 transition-colors">📊</div>
                        <div>
                            <h4 className="text-sm font-black text-zinc-900 group-hover:text-blue-600 transition-colors">Rekomendasi Pasar</h4>
                            <p className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">Tren Konsumen</p>
                        </div>
                    </div>
                    <p className="text-sm font-semibold text-zinc-600 leading-relaxed">
                        Fokuskan stok pada produk <span className="text-zinc-900 font-black underline decoration-amber-400 hover:bg-amber-100 transition-all">Minuman Dingin</span> karena diprediksi akan ada kenaikan permintaan 2x lipat besok.
                    </p>
                </div>

                {/* Card: Keputusan Strategis */}
                <div className="bg-white rounded-[32px] p-7 shadow-[0_15px_45px_rgba(0,0,0,0.04)] border border-zinc-100 space-y-4 hover:shadow-xl hover:scale-[1.02] transition-all duration-500 group">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-amber-500/10 flex items-center justify-center rounded-[18px] text-2xl group-hover:bg-amber-500/20 transition-colors">💡</div>
                        <div>
                            <h4 className="text-sm font-black text-zinc-900 group-hover:text-amber-600 transition-colors">Dukungan Keputusan</h4>
                            <p className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">Actionable Step</p>
                        </div>
                    </div>
                    <p className="text-sm font-semibold text-zinc-600 leading-relaxed">
                        Kurangi margin keuntungan pada <span className="text-zinc-900 font-black">Produk Paket Hemat</span> sebesar 5% untuk menarik kembali customer yang sudah 14 hari tidak berkunjung.
                    </p>
                </div>

                {/* Card: Prediksi Masa Depan */}
                <div className="bg-white rounded-[32px] p-7 shadow-[0_15px_45px_rgba(0,0,0,0.04)] border border-zinc-100 space-y-4 hover:shadow-xl hover:scale-[1.02] transition-all duration-500 group">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-emerald-500/10 flex items-center justify-center rounded-[18px] text-2xl group-hover:bg-emerald-500/20 transition-colors">🔮</div>
                        <div>
                            <h4 className="text-sm font-black text-zinc-900 group-hover:text-emerald-600 transition-colors">Prediksi Pertumbuhan</h4>
                            <p className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">Growth Estimator</p>
                        </div>
                    </div>
                    <div className="bg-emerald-50 p-4 rounded-[20px] flex items-center justify-between group-hover:bg-emerald-100 transition-colors">
                        <span className="text-xs font-black text-emerald-800">Profit Bulan Depan</span>
                        <div className="text-right">
                            <span className="text-lg font-black text-emerald-600">+18%</span>
                            <p className="text-[8px] font-extrabold text-emerald-400 uppercase tracking-widest">Estimasi Optimis</p>
                        </div>
                    </div>
                </div>

                {/* Card: Efisiensi Stok */}
                <div className="bg-white rounded-[32px] p-7 shadow-[0_15px_45px_rgba(0,0,0,0.04)] border border-zinc-100 space-y-4 hover:shadow-xl hover:scale-[1.02] transition-all duration-500 group">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-red-500/10 flex items-center justify-center rounded-[18px] text-2xl group-hover:bg-red-500/20 transition-colors">📦</div>
                        <div>
                            <h4 className="text-sm font-black text-zinc-900 group-hover:text-red-600 transition-colors">Kesehatan Inventori</h4>
                            <p className="text-[10px] font-extrabold text-zinc-400 uppercase tracking-widest">Stock Intelligence</p>
                        </div>
                    </div>
                    <p className="text-sm font-semibold text-zinc-600 leading-relaxed">
                        Segera buat promo <span className="text-red-500 font-bold italic">Flash Sale</span> untuk 3 produk yang sudah mengendap lebih dari 30 hari guna menjaga arus kas.
                    </p>
                </div>

            </div>

            {/* Footer Insight */}
            <div className="text-center pb-12 opacity-40">
                <p className="text-[10px] font-black uppercase tracking-[0.3em]">Berdasarkan 1.240 data transaksi terbaru</p>
            </div>
        </div>
    );
}
