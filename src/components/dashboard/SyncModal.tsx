"use client";

import { useAutoSync } from "@/lib/syncEngine";
import { useState, useEffect } from "react";

interface SyncModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function SyncModal({ isOpen, onClose }: SyncModalProps) {
  const { status, forcePull, forcePush } = useAutoSync(false);
  const [showStatus, setShowStatus] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (status.error) {
      setShowStatus(true);
      setTimeout(() => setShowStatus(false), 5000);
    }
  }, [status.error]);

  if (!isOpen) return null;

  const handlePush = async () => {
    try {
      setSuccessMsg("");
      await forcePush();
      setSuccessMsg("Berhasil mengirim data ke Cloud!");
      setShowStatus(true);
      setTimeout(() => {
        setShowStatus(false);
        onClose();
      }, 2000);
    } catch (err) {}
  };

  const handlePull = async () => {
    try {
      setSuccessMsg("");
      await forcePull();
      setSuccessMsg("Berhasil menarik data terbaru!");
      setShowStatus(true);
      setTimeout(() => {
        setShowStatus(false);
        onClose();
      }, 2000);
    } catch (err) {}
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-5">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-zinc-900/60 backdrop-blur-sm animate-in fade-in duration-300"
        onClick={onClose}
      ></div>

      {/* Modal Content */}
      <div className="relative w-full max-w-[400px] bg-white rounded-[2.5rem] shadow-2xl shadow-black/20 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-10 duration-500">
        
        {/* Header Decor */}
        <div className="h-32 bg-gradient-to-br from-[#FBCA24] to-[#FBBF24] relative flex items-center justify-center">
            <div className="absolute inset-0 opacity-10">
                <svg width="100%" height="100%"><pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="1"/></pattern><rect width="100%" height="100%" fill="url(#grid)" /></svg>
            </div>
            <div className="w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center relative z-10 animate-bounce">
                <svg className={`w-8 h-8 text-amber-500 ${status.loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
            </div>
        </div>

        <div className="p-8 text-center bg-white relative">
            <h3 className="text-xl font-black text-zinc-900 tracking-tight mb-2">Pilih Aksi Sinkronisasi</h3>
            <p className="text-[12px] font-bold text-zinc-400 uppercase tracking-widest mb-8">Pastikan koneksi internet stabil</p>

            <div className="grid grid-cols-1 gap-4 mb-2">
                {/* Option: Push */}
                <button
                    disabled={status.loading}
                    onClick={handlePush}
                    className="group relative flex items-center gap-4 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-50 text-left p-5 rounded-[1.5rem] transition-all active:scale-95 overflow-hidden"
                >
                    <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-white font-black text-[14px] leading-tight mb-0.5">Sinkronkan (Push)</span>
                        <span className="text-white/40 text-[10px] font-bold uppercase tracking-wider">Kirim data lokal ke cloud</span>
                    </div>
                    <div className="absolute right-[-20px] bottom-[-20px] opacity-[0.03] group-hover:opacity-[0.08] transition-opacity">
                        <svg width="100" height="100" viewBox="0 0 24 24" fill="currentColor"><path d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                    </div>
                </button>

                {/* Option: Pull */}
                <button
                    disabled={status.loading}
                    onClick={handlePull}
                    className="group relative flex items-center gap-4 bg-amber-50 hover:bg-amber-100 disabled:opacity-50 text-left p-5 rounded-[1.5rem] transition-all active:scale-95 border border-amber-200/50 overflow-hidden"
                >
                    <div className="w-10 h-10 bg-amber-500 rounded-xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-transform shadow-lg shadow-amber-500/30">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                    </div>
                    <div className="flex flex-col">
                        <span className="text-amber-900 font-black text-[14px] leading-tight mb-0.5">Ambil Data (Pull)</span>
                        <span className="text-amber-700/50 text-[10px] font-bold uppercase tracking-wider">Tarik data terbaru dari cloud</span>
                    </div>
                    <div className="absolute right-[-20px] bottom-[-20px] text-amber-500 opacity-[0.03] group-hover:opacity-[0.1] transition-opacity">
                        <svg width="100" height="100" viewBox="0 0 24 24" fill="currentColor"><path d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
                    </div>
                </button>
            </div>

            {/* Status Feedback */}
            {showStatus && (
                <div className={`mt-4 p-4 rounded-2xl text-[12px] font-bold animate-in fade-in slide-in-from-top-2 duration-300 ${status.error ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-emerald-50 text-emerald-600 border border-emerald-100'}`}>
                    {status.error || successMsg}
                </div>
            )}

            <button 
                onClick={onClose}
                disabled={status.loading}
                className="mt-6 text-zinc-400 hover:text-zinc-600 text-[11px] font-black uppercase tracking-widest transition-colors disabled:opacity-20"
            >
                Batal & Tutup
            </button>
        </div>

      </div>
    </div>
  );
}
