"use client";

import React, { useState } from "react";
import NavtopDashboard from "@/components/dashboard/NavtopDashboard";
import NavBot from "@/components/partials/NavBot";

// ─── Feature List ────────────────────────────────────────────────
const FEATURES = [
  { id: "market", label: "Tren Pasar", desc: "Pola permintaan & minat konsumen" },
  { id: "strategy", label: "Saran Strategis", desc: "Langkah konkret yang bisa diambil" },
  { id: "prediction", label: "Prediksi Profit", desc: "Estimasi pertumbuhan bulan depan" },
  { id: "inventory", label: "Kesehatan Stok", desc: "Alert produk lambat & stok optimal" },
  { id: "trending", label: "Tren Indonesia", desc: "Produk viral UMKM minggu ini" },
];

// ─── Insight Steps (Story Format) ───────────────────────────────
const INSIGHTS: any[] = [
  {
    id: "market",
    label: "Tren Pasar",
    headline: "Peluang besar minggu ini!",
    summary: "Minuman Dingin & Snack diprediksi lebih banyak dicari.",
    bigStat: "6×",
    bigStatLabel: "lebih laris dari biasanya",
    detail: "Pola ini terjadi setiap akhir pekan dan sore hari. Siapkan stok lebih banyak sebelum Jumat.",
    context: ["Akhir pekan", "Sore hari", "Cuaca panas"],
    contextHighlight: "Minuman Dingin & Snack",
    actionLabel: "Oke, saya mengerti",
    actionAlt: "Lewati",
    icon: <svg className="w-6 h-6 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
  },
  {
    id: "strategy",
    label: "Yang Perlu Dilakukan",
    headline: "3 langkah mudah untuk Anda",
    summary: "AI menemukan cara cepat tingkatkan penjualan.",
    steps: [
      { text: "Buat promo diskon 5% untuk Paket Hemat", tag: "Hari ini" },
      { text: "Hubungi pelanggan yang sudah lama tidak datang", tag: "Besok" },
      { text: "Tambah stok minuman sebelum akhir pekan", tag: "Minggu ini" },
    ],
    actionLabel: "✅ Siap, saya akan coba",
    actionAlt: "Lewati",
    icon: <svg className="w-6 h-6 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>,
  },
  {
    id: "prediction",
    label: "Prediksi Keuntungan",
    headline: "Keuntungan bisa naik bulan depan",
    summary: "Kalau saran tadi dijalankan, ini perkiraannya.",
    bigStat: "+18%",
    bigStatLabel: "perkiraan kenaikan profit",
    detail: "Dengan skenario lebih hati-hati, keuntungan tetap bisa naik sekitar 9%. Ini estimasi berdasarkan histori toko Anda.",
    confidence: 78,
    actionLabel: "💪 Semangat, saya optimis!",
    actionAlt: "Lewati",
    icon: <svg className="w-6 h-6 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>,
  },
  {
    id: "inventory",
    label: "Perhatian Stok",
    headline: "Ada barang yang perlu segera dijual",
    summary: "3 produk sudah lama mengendap di toko Anda.",
    items: [
      { name: "Kue Kering Jahe", days: "38 hari", urgent: true },
      { name: "Minuman Soda Impor", days: "31 hari", urgent: true },
      { name: "Sirup Premium", days: "22 hari", urgent: false },
    ],
    detail: "Coba buat promo bundling atau diskon khusus untuk produk ini agar kas tetap lancar.",
    actionLabel: "🚨 Oke, saya akan promo sekarang",
    actionAlt: "Nanti saja",
    icon: <svg className="w-6 h-6 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
  },
  {
    id: "trending",
    label: "Tren Indonesia",
    headline: "Ini yang lagi viral di UMKM Indonesia",
    summary: "Produk populer yang bisa jadi peluang baru.",
    trendItems: [
      { nama: "Minuman Boba & Thai Tea", alasan: "Masih jadi favorit anak muda", relevan: false },
      { nama: "Makanan Sehat & Organik", alasan: "Tren gaya hidup sehat meningkat", relevan: false },
      { nama: "Snack Kekinian", alasan: "Viral di TikTok dan Instagram", relevan: false },
    ],
    tips: "Pertimbangkan bundling produk Anda dengan item yang sedang tren.",
    actionLabel: "💡 Menarik, saya catat!",
    actionAlt: "Lewati",
    icon: <svg className="w-6 h-6 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" /></svg>,
  },
];

// ─── Shared SVG Icon Component ───────────────────────────────────
const FeatureIcon = ({ id }: { id: string }) => {
  const icons: Record<string, React.ReactNode> = {
    market: <svg className="w-5 h-5 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" /></svg>,
    strategy: <svg className="w-5 h-5 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>,
    prediction: <svg className="w-5 h-5 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" /></svg>,
    inventory: <svg className="w-5 h-5 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>,
    trending: <svg className="w-5 h-5 text-zinc-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" /><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 16.121A3 3 0 1012.015 11L11 14H9c0 .768.293 1.536.879 2.121z" /></svg>,
  };
  return icons[id] || null;
};

export default function AIAnalysisPage() {
  const [state, setState] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [step, setStep] = useState(0);
  const [acknowledged, setAcknowledged] = useState<boolean[]>([]);
  const [insights, setInsights] = useState<any[]>(INSIGHTS);
  const [personalNote, setPersonalNote] = useState<string>("");
  const [peakHour, setPeakHour] = useState<string>("");
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [thinkingContent, setThinkingContent] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleAnalyze = async () => {
    setState("loading");
    setAcknowledged([]);
    setStep(0);
    setErrorMsg("");

    try {
      // Ambil data dari localStorage
      const token = localStorage.getItem("jitu_auth_token");
      const transactions = JSON.parse(localStorage.getItem("jitu_pos_transactions") || "[]");
      const products = JSON.parse(localStorage.getItem("jitu_products") || "[]");
      const stores = JSON.parse(localStorage.getItem("jitu_consignment_stores") || "[]");
      const product_stores = JSON.parse(localStorage.getItem("jitu_consignment_titipan") || "[]");

      const { CONFIG } = await import("@/lib/config");
      const response = await fetch(CONFIG.ENDPOINTS.AI_ANALYZE, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ transactions, products, stores, product_stores }),
      });

      if (!response.ok) {
        throw new Error("Gagal terhubung ke server AI.");
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      let done = false;
      let fullContent = "";

      if (!reader) throw new Error("Tidak dapat membaca data stream.");

      while (!done) {
        const { value, done: doneReading } = await reader.read();
        done = doneReading;
        if (doneReading) break;

        const chunk = decoder.decode(value);
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (line.startsWith("data: ")) {
            try {
              const strData = line.replace("data: ", "").trim();
              if (!strData) continue;
              const json = JSON.parse(strData);

              if (json.type === "thinking") {
                setThinkingContent((prev) => prev + json.content);
              } else if (json.type === "content") {
                fullContent += json.content;
              } else if (json.type === "done") {
                const ai = json.data;
                if (ai.personal_note) setPersonalNote(ai.personal_note);
                if (ai.peak_hour) setPeakHour(ai.peak_hour);
                setInsights([
                  {
                    ...INSIGHTS[0],
                    headline: ai.market?.headline || INSIGHTS[0].headline,
                    summary: ai.market?.summary || INSIGHTS[0].summary,
                    contextHighlight: ai.market?.topProduct || INSIGHTS[0].contextHighlight,
                    growthBadge: ai.market?.growthBadge || "↑",
                    context: ai.market?.contextTags || INSIGHTS[0].context,
                  },
                  {
                    ...INSIGHTS[1],
                    headline: ai.strategy?.headline || INSIGHTS[1].headline,
                    summary: ai.strategy?.summary || INSIGHTS[1].summary,
                    steps: ai.strategy?.steps || INSIGHTS[1].steps,
                  },
                  {
                    ...INSIGHTS[2],
                    headline: ai.prediction?.headline || INSIGHTS[2].headline,
                    summary: ai.prediction?.summary || INSIGHTS[2].summary,
                    bigStat: ai.prediction?.optimistic || INSIGHTS[2].bigStat,
                    bigStatLabel: "perkiraan kenaikan profit",
                    confidence: ai.prediction?.confidence || 75,
                    detail: ai.prediction?.detail || INSIGHTS[2].detail,
                  },
                  {
                    ...INSIGHTS[3],
                    headline: ai.inventory?.headline || INSIGHTS[3].headline,
                    summary: ai.inventory?.summary || INSIGHTS[3].summary,
                    items: ai.inventory?.items || INSIGHTS[3].items,
                    detail: ai.inventory?.detail || INSIGHTS[3].detail,
                  },
                  {
                    ...INSIGHTS[4],
                    headline: ai.tren_indonesia?.headline || INSIGHTS[4].headline,
                    summary: ai.tren_indonesia?.summary || INSIGHTS[4].summary,
                    trendItems: ai.tren_indonesia?.items || INSIGHTS[4].trendItems,
                    tips: ai.tren_indonesia?.tips || INSIGHTS[4].tips,
                  },
                ]);
                done = true;
              } else if (json.type === "error") {
                throw new Error(json.message);
              }
            } catch (e) {
              console.warn("Parse chunk error:", e);
            }
          }
        }
      }

      setState("done");
    } catch (err: any) {
      console.error("[AI Analyze]", err.message);
      setErrorMsg(err.message || "Koneksi gagal. Periksa jaringan Anda.");
      setState("error");
    }
  };

  const handleAck = () => {
    setAcknowledged((prev) => [...prev, true]);
    if (step < insights.length - 1) {
      setStep((s) => s + 1);
    }
  };

  const handleSkip = () => {
    // Tetap tandai sebagai "dilihat" agar bisa masuk ke recap
    setAcknowledged((prev) => [...prev, true]);
    if (step < insights.length - 1) {
      setStep((s) => s + 1);
    }
  };

  const handleSpeak = () => {
    if (typeof window === "undefined") return;

    if (isSpeaking) {
      const players = document.querySelectorAll("audio[data-tts]");
      players.forEach((p: any) => {
        p.pause();
        p.src = ""; // Clear src to stop loading
      });
      setIsSpeaking(false);
      return;
    }

    const fullText = `Halo bos JITU! Ini ringkasan buat kamu. ${personalNote}. Tetap semangat ya!`;
    
    // Fungsi untuk memecah teks menjadi potongan kecil (~180 karakter)
    const chunks: string[] = [];
    const sentences = fullText.split(/[.!?]\s+/);
    let currentChunk = "";

    sentences.forEach((sentence) => {
      if ((currentChunk + sentence).length < 180) {
        currentChunk += sentence + ". ";
      } else {
        if (currentChunk) chunks.push(currentChunk.trim());
        currentChunk = sentence + ". ";
      }
    });
    if (currentChunk) chunks.push(currentChunk.trim());

    if (chunks.length === 0) return;

    let chunkIndex = 0;

    const playNextChunk = () => {
      if (chunkIndex >= chunks.length) {
        setIsSpeaking(false);
        return;
      }

      const text = chunks[chunkIndex];
      const url = `/api/tts?text=${encodeURIComponent(text)}`;
      const audio = new Audio(url);
      audio.setAttribute("data-tts", "true");

      audio.onplay = () => setIsSpeaking(true);
      audio.onended = () => {
        chunkIndex++;
        playNextChunk();
      };
      audio.onerror = () => {
        console.error("Audio error on chunk", chunkIndex);
        setIsSpeaking(false);
      };

      audio.play().catch((err) => {
        console.error("Playback failed:", err);
        setIsSpeaking(false);
      });
    };

    playNextChunk();
  };

  const insight = insights[step];
  const allDone = acknowledged.length === insights.length;

  return (
    <main className="min-h-dvh bg-[#F4F7FE]">
      <NavtopDashboard title="Analisis AI" showBackButton backUrl="/laporan" />

      <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-4 space-y-6 md:grid md:grid-cols-12 md:gap-6 md:space-y-0 md:pb-6 md:pt-6 pb-34">

        {/* ══ IDLE ══ */}
        {state === "idle" && (
          <div className="col-span-12 space-y-5 animate-in fade-in duration-700">
            {/* Hero */}
            <div className="bg-gradient-to-br from-[#FBCA24] to-[#FBBF24] rounded-[2rem] p-6 shadow-lg shadow-amber-200/60 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-x-4 -translate-y-8 blur-xl" />
              <div className="relative z-10">
                <p className="text-[10px] font-black uppercase tracking-[0.25em] text-zinc-900/50 mb-1">JITU Intelligence</p>
                <h2 className="text-[22px] font-black text-zinc-950 leading-tight mb-2">Analisis Bisnis<br />Berbasis AI</h2>
                <p className="text-[13px] font-semibold text-zinc-900/55 leading-relaxed mb-5">
                  Proses histori toko Anda untuk dapat rekomendasi pasar, prediksi keuntungan, dan langkah nyata yang bisa diambil sekarang.
                </p>
                <button onClick={handleAnalyze} className="w-full bg-zinc-950 text-amber-400 font-black text-[15px] py-4 rounded-2xl active:scale-95 transition-all duration-200 shadow-lg shadow-zinc-900/20">
                  Mulai Analisis Sekarang
                </button>
              </div>
            </div>

            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-zinc-400 px-1">Yang Akan Dianalisis</p>

            <div className="bg-white rounded-[2rem] shadow-sm border border-zinc-100/80 overflow-hidden">
              {FEATURES.map((f, i) => (
                <div key={f.id} className={`flex items-center gap-4 px-5 py-4 ${i < FEATURES.length - 1 ? "border-b border-zinc-50" : ""}`}>
                  <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
                    <FeatureIcon id={f.id} />
                  </div>
                  <div>
                    <p className="text-[13px] font-extrabold text-zinc-900">{f.label}</p>
                    <p className="text-[11px] font-medium text-zinc-400">{f.desc}</p>
                  </div>
                  <svg className="w-4 h-4 text-zinc-200 ml-auto shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                </div>
              ))}
            </div>

            <div className="bg-amber-50 text-amber-700 border border-amber-100 rounded-2xl px-4 py-3.5 text-[11px] font-semibold flex items-start gap-2.5">
              <svg className="w-4 h-4 shrink-0 mt-0.5 text-amber-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              <span>Semakin lengkap data transaksi Anda, semakin akurat rekomendasi yang diberikan AI.</span>
            </div>
          </div>
        )}

        {/* ══ LOADING ══ */}
        {state === "loading" && (
          <div className="col-span-12 flex flex-col items-center justify-center py-28 space-y-6 animate-in fade-in duration-500">
            <div className="relative flex items-center justify-center">
              <div className="absolute w-24 h-24 bg-amber-300/30 rounded-full animate-ping" />
              <div className="absolute w-16 h-16 bg-amber-400/20 rounded-full animate-pulse" />
              <div className="w-16 h-16 bg-gradient-to-br from-[#FBCA24] to-[#FBBF24] rounded-full flex items-center justify-center shadow-xl shadow-amber-300/50 relative z-10">
                <svg className="w-7 h-7 text-zinc-950 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-80" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
              </div>
            </div>
            <div className="text-center space-y-2">
              <p className="text-[18px] font-black text-zinc-900">AI Sedang Berpikir...</p>
              <p className="text-[13px] font-semibold text-zinc-400">Memproses data toko Anda<br />Proses akan berjalan lama tergantung banyaknya data yang anda miliki</p>
            </div>
            <div className="flex gap-2">
              {[0, 0.2, 0.4].map((delay, i) => (
                <div key={i} className="w-2.5 h-2.5 bg-amber-400 rounded-full animate-bounce" style={{ animationDelay: `${delay}s` }} />
              ))}
            </div>
          </div>
        )}

        {/* ══ ERROR ══ */}
        {state === "error" && (
          <div className="col-span-12 flex flex-col items-center justify-center py-20 space-y-5 animate-in fade-in duration-500">
            <div className="w-16 h-16 bg-zinc-100 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <div className="text-center space-y-2">
              <p className="text-[17px] font-black text-zinc-900">Gagal Melakukan Analisis</p>
              <p className="text-[13px] font-semibold text-zinc-400 max-w-[260px] leading-relaxed">{errorMsg}</p>
            </div>
            <button onClick={handleAnalyze} className="bg-amber-400 text-zinc-950 font-black text-[14px] px-8 py-4 rounded-2xl active:scale-95 transition-all shadow-md shadow-amber-200">
              Coba Lagi
            </button>
            <button onClick={() => setState("idle")} className="text-zinc-400 font-semibold text-[13px]">
              Kembali
            </button>
          </div>
        )}

        {/* ══ STORY CARDS ══ */}
        {state === "done" && !allDone && (
          <div className="col-span-12 space-y-5 animate-in fade-in duration-700">

            {/* Progress Header */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-black uppercase tracking-widest text-zinc-400">Insight {step + 1} dari {insights.length}</p>
                <p className="text-[15px] font-black text-zinc-900">{insight.label}</p>
              </div>
              <div className="flex gap-1.5 items-center">
                {insights.map((_, i) => (
                  <div key={i} onClick={() => setStep(i)}
                    className={`rounded-full transition-all duration-300 cursor-pointer ${i === step ? "w-6 h-2.5 bg-amber-400" : i < step ? "w-2.5 h-2.5 bg-zinc-300" : "w-2.5 h-2.5 bg-zinc-200"}`}
                  />
                ))}
              </div>
            </div>

            {/* Card */}
            <div className="bg-white rounded-[2rem] shadow-md shadow-zinc-200/60 overflow-hidden">
              {/* Amber Top Banner — same for all */}
              <div className="bg-gradient-to-br from-[#FBCA24] to-[#FBBF24] px-6 pt-6 pb-8 flex items-start gap-4">
                <div className="w-12 h-12 bg-white/30 rounded-2xl flex items-center justify-center shrink-0 backdrop-blur-sm">
                  {insight.icon}
                </div>
                <div>
                  <p className="text-[18px] font-black text-zinc-950 leading-snug">{insight.headline}</p>
                  <p className="text-[13px] font-semibold text-zinc-900/60 mt-1">{insight.summary}</p>
                </div>
              </div>

              {/* Content */}
              <div className="px-6 py-5 space-y-5 -mt-3 bg-white rounded-t-[2rem] relative z-10">

                {/* Big Stat */}
                {"bigStat" in insight && (
                  <div className="bg-zinc-50 rounded-2xl p-5 text-center">
                    <p className="text-[52px] font-black leading-none text-zinc-900">{insight.bigStat}</p>
                    <p className="text-[13px] font-bold text-zinc-400 mt-2">{insight.bigStatLabel}</p>
                  </div>
                )}

                {/* Confidence bar (prediction only) */}
                {"confidence" in insight && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between">
                      <p className="text-[11px] font-bold text-zinc-400">Kepercayaan AI</p>
                      <p className="text-[11px] font-black text-zinc-700">{insight.confidence}%</p>
                    </div>
                    <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                      <div className="h-full bg-amber-400 rounded-full" style={{ width: `${insight.confidence}%` }} />
                    </div>
                  </div>
                )}

                {/* Context tags (market) */}
                {"context" in insight && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between bg-amber-50 rounded-2xl px-4 py-3">
                      <p className="text-[13px] font-extrabold text-zinc-800">{insight.contextHighlight}</p>
                      <span className="bg-amber-400 text-zinc-950 text-[10px] font-black px-2.5 py-1 rounded-full">
                        {insight.growthBadge || "↑"}
                      </span>
                    </div>
                    <div className="flex gap-2 flex-wrap">
                      {insight.context.map((t: string) => (
                        <span key={t} className="bg-zinc-100 text-zinc-500 text-[11px] font-bold px-3 py-1.5 rounded-full">{t}</span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Steps */}
                {"steps" in insight && (
                  <div className="space-y-3">
                    {insight.steps.map((s: any, i: number) => (
                      <div key={i} className="flex items-center gap-3 bg-zinc-50 rounded-2xl px-4 py-3.5">
                        <div className="w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center shrink-0">
                          <span className="text-[12px] font-black text-zinc-950">{i + 1}</span>
                        </div>
                        <p className="text-[13px] font-semibold text-zinc-800 flex-1 leading-snug">{s.text}</p>
                        <span className="text-[10px] font-black bg-white border border-zinc-200 text-zinc-500 px-2 py-1 rounded-full shrink-0">{s.tag}</span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inventory Items */}
                {"items" in insight && (
                  <div className="space-y-2.5">
                    {insight.items.map((item: any, i: number) => (
                      <div key={i} className="flex items-center justify-between bg-zinc-50 rounded-2xl px-4 py-3.5 gap-3">
                        <div>
                          <p className="text-[13px] font-bold text-zinc-900 leading-tight">{item.name}</p>
                          <p className="text-[11px] text-zinc-400 font-medium">Akan bertahan <b>{item.days}</b> dilihat dari rata-rata penjualan</p>
                        </div>
                        <span className={`text-[10px] font-black px-2.5 py-1 rounded-full shrink-0 ${item.urgent ? "bg-red-50 text-red-500" : "bg-amber-50 text-amber-600"}`}>
                          {item.urgent ? "Kritis" : "Perhatian"}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tren Indonesia Items */}
                {"trendItems" in insight && (
                  <div className="space-y-2.5">
                    {insight.trendItems.map((item: any, i: number) => (
                      <div key={i} className="flex items-center gap-3 bg-zinc-50 rounded-2xl px-4 py-3.5">
                        <div className="w-7 h-7 bg-amber-400 rounded-full flex items-center justify-center shrink-0">
                          <span className="text-[11px] font-black text-zinc-950">{i + 1}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-bold text-zinc-900 leading-snug">{item.nama}</p>
                          <p className="text-[11px] text-zinc-400 font-medium leading-relaxed">{item.alasan}</p>
                        </div>
                        {item.relevan && (
                          <span className="text-[10px] font-black bg-amber-50 text-amber-600 px-2.5 py-1 rounded-full shrink-0">Cocok!</span>
                        )}
                      </div>
                    ))}
                    {"tips" in insight && insight.tips && (
                      <div className="bg-amber-50 border border-amber-100 rounded-2xl px-4 py-3 flex gap-2.5 items-start">
                        <span className="text-amber-500 text-[14px] shrink-0">💡</span>
                        <p className="text-[12px] font-semibold text-amber-700 leading-relaxed">{insight.tips}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Detail */}
                {"detail" in insight && insight.detail && (
                  <p className="text-[12px] font-medium text-zinc-400 leading-relaxed px-1">{insight.detail}</p>
                )}

                {/* Action Buttons */}
                <div className="space-y-2.5 pt-2">
                  <button onClick={handleAck} className="w-full bg-zinc-950 text-white font-black text-[15px] py-4.5 rounded-2xl active:scale-95 transition-all duration-200">
                    {insight.actionLabel}
                  </button>
                  <button onClick={handleSkip} className="w-full bg-zinc-100 text-zinc-400 font-bold text-[13px] py-3.5 rounded-2xl active:scale-95 transition-all duration-200">
                    {insight.actionAlt}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ══ ALL DONE — Celebration + Full Recap ══ */}
        {state === "done" && allDone && (
          <div className="col-span-12 space-y-5 animate-in fade-in zoom-in-95 duration-700">

            {/* Celebration */}
            <div className="bg-gradient-to-br from-[#FBCA24] to-[#FBBF24] rounded-[2rem] p-6 shadow-lg shadow-amber-200/60 text-center relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-x-4 -translate-y-8 blur-xl" />
              <div className="relative z-10 space-y-2">
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto backdrop-blur-sm mb-4">
                  <svg className="w-8 h-8 text-zinc-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                </div>
                <p className="text-[22px] font-black text-zinc-950">Analisis Selesai!</p>
                <p className="text-[13px] font-semibold text-zinc-900/60">Berikut ringkasan semua insight untuk bisnis Anda</p>

                {peakHour && (
                  <div className="mt-4 inline-flex items-center gap-2 bg-white/40 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                    <span className="text-[14px]">🔥</span>
                    <p className="text-[11px] font-black text-zinc-900 uppercase tracking-tight">Jam Teramai: {peakHour}</p>
                  </div>
                )}

                <button onClick={() => setState("idle")} className="mt-4 w-full bg-zinc-950 text-amber-400 font-black text-[14px] py-3.5 rounded-2xl active:scale-95 transition-all">
                  Analisis Ulang
                </button>
              </div>
            </div>

            {/* Recap Cards — dinamis dari AI */}
            {insights.map((ins) => (
              <div key={ins.id} className="bg-white rounded-[2rem] shadow-sm border border-zinc-100 overflow-hidden">
                {/* Card Header */}
                <div className="px-5 pt-5 pb-2 flex items-center gap-3">
                  <div className="w-9 h-9 bg-amber-50 rounded-xl flex items-center justify-center shrink-0">
                    <FeatureIcon id={ins.id} />
                  </div>
                  <div>
                    <p className="text-[14px] font-extrabold text-zinc-900">{ins.label}</p>
                    <p className="text-[9px] font-black uppercase tracking-[0.2em] text-zinc-400">{ins.headline}</p>
                  </div>
                </div>
                <div className="h-px bg-zinc-50 mx-5 my-3" />
                {/* Card Body */}
                <div className="px-5 pb-5 space-y-3">
                  {/* Market */}
                  {"context" in ins && (
                    <>
                      <div className="flex items-center justify-between bg-amber-50 rounded-2xl px-3 py-2">
                        <p className="text-[11px] font-extrabold text-zinc-800 leading-tight flex-1">{ins.contextHighlight}</p>
                        <span className="bg-amber-400 text-zinc-950 text-[9px] font-black px-2 py-0.5 rounded-full ml-2">
                          {ins.growthBadge || "↑"}
                        </span>
                      </div>
                      <div className="flex gap-2 flex-wrap">
                        {ins.context.map((t: string) => (
                          <span key={t} className="bg-zinc-100 text-zinc-500 text-[11px] font-bold px-3 py-1.5 rounded-full">{t}</span>
                        ))}
                      </div>
                    </>
                  )}
                  {/* Strategy */}
                  {"steps" in ins && (
                    <div className="space-y-2.5">
                      {ins.steps.map((s: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 bg-zinc-50 rounded-2xl px-4 py-3">
                          <div className="w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center shrink-0">
                            <span className="text-[11px] font-black text-zinc-950">{i + 1}</span>
                          </div>
                          <p className="text-[12px] font-semibold text-zinc-700 flex-1">{s.text}</p>
                          <span className="text-[10px] font-black bg-white border border-zinc-200 text-zinc-500 px-2 py-1 rounded-full shrink-0">{s.tag}</span>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Prediction */}
                  {"confidence" in ins && (
                    <>
                      <div className="flex gap-3">
                        <div className="flex-1 bg-zinc-50 rounded-2xl p-3.5 text-center">
                          <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 mb-1">Optimis</p>
                          <p className="text-[28px] font-black text-zinc-900 leading-none">{ins.bigStat}</p>
                        </div>
                        <div className="flex-1 bg-zinc-50 rounded-2xl p-3.5 text-center">
                          <p className="text-[9px] font-black uppercase tracking-widest text-zinc-400 mb-1">Moderat</p>
                          <p className="text-[28px] font-black text-zinc-400 leading-none">~{Math.round((parseInt(ins.bigStat) || 18) / 2)}%</p>
                        </div>
                      </div>
                      <div className="space-y-1.5">
                        <div className="flex justify-between">
                          <p className="text-[11px] font-bold text-zinc-400">Kepercayaan AI</p>
                          <p className="text-[11px] font-black text-zinc-700">{ins.confidence}%</p>
                        </div>
                        <div className="h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-400 rounded-full" style={{ width: `${ins.confidence}%` }} />
                        </div>
                      </div>
                    </>
                  )}
                  {/* Inventory */}
                  {"items" in ins && (
                    <div className="space-y-2.5">
                      {ins.items.map((item: any, i: number) => (
                        <div key={i} className="flex items-center justify-between bg-zinc-50 rounded-2xl px-4 py-3 gap-3">
                          <div>
                            <p className="text-[13px] font-bold text-zinc-900 leading-tight">{item.name}</p>
                            <p className="text-[11px] text-zinc-400">Bertahan {item.days}</p>
                          </div>
                          <span className={`text-[10px] font-black px-2.5 py-1 rounded-full shrink-0 ${item.urgent ? "bg-red-50 text-red-500" : "bg-amber-50 text-amber-600"}`}>
                            {item.urgent ? "Kritis" : "Perhatian"}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {/* Tren Indonesia */}
                  {"trendItems" in ins && (
                    <div className="space-y-2.5">
                      {ins.trendItems.map((item: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 bg-zinc-50 rounded-2xl px-4 py-3">
                          <div className="w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center shrink-0">
                            <span className="text-[11px] font-black text-zinc-950">{i + 1}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-[12px] font-bold text-zinc-900 leading-tight">{item.nama}</p>
                            <p className="text-[10px] font-medium text-zinc-500 leading-relaxed">{item.alasan}</p>
                          </div>
                          {item.relevan && (
                            <span className="text-[9px] font-black bg-amber-50 text-amber-600 px-2 py-1 rounded-full shrink-0">Cocok!</span>
                          )}
                        </div>
                      ))}
                      {"tips" in ins && ins.tips && (
                        <div className="bg-amber-50 border border-amber-100 rounded-2xl px-3 py-2 flex gap-2 items-start">
                          <span className="text-amber-500 text-[12px] shrink-0 mt-0.5">💡</span>
                          <p className="text-[11px] font-semibold text-amber-700 leading-relaxed">{ins.tips}</p>
                        </div>
                      )}
                    </div>
                  )}
                  {/* Detail text */}
                  {"detail" in ins && ins.detail && (
                    <p className="text-[11px] font-medium text-zinc-400 leading-relaxed">{ins.detail}</p>
                  )}
                </div>
              </div>
            ))}

            <div className="flex items-center justify-center gap-2 py-2">
              <div className="h-px bg-zinc-200 flex-1" />
              <p className="text-[10px] font-bold text-zinc-400 px-2">Berdasarkan data lokal toko Anda</p>
              <div className="h-px bg-zinc-200 flex-1" />
            </div>

            {/* AI Personal Message / Closing Note */}
            {personalNote && (
              <div className="mt-4 mb-6 relative group transition-all duration-200">
                <div className="absolute -inset-1 bg-gradient-to-r from-amber-200 to-orange-200 rounded-[2rem] blur opacity-25 group-hover:opacity-40 transition duration-1000 group-hover:duration-200" />
                <div className="relative bg-white border border-amber-100 rounded-[2rem] p-6 shadow-sm overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                    <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 24 24"><path d="M14.017 21L14.017 18C14.017 16.8954 14.9124 16 16.017 16H19.017C20.1216 16 21.017 16.8954 21.017 18V21M14.017 21H21.017M14.017 21V10C14.017 8.89543 14.9124 8 16.017 8H19.017C20.1216 8 21.017 8.89543 21.017 10V11M3 21L3 18C3 16.8954 3.89543 16 5 16H8C9.10457 16 10 16.8954 10 18V21M3 21H10M3 21V10C3 8.89543 3.89543 8 5 8H8C9.10457 8 10 8.89543 10 10V11" /></svg>
                  </div>
                  <div className="relative z-10 flex flex-col">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 bg-amber-400 rounded-2xl flex items-center justify-center shadow-inner">
                        <span className="text-[18px]">!</span>
                      </div>
                      <div>
                        <p className="text-[14px] font-black text-zinc-950 uppercase tracking-wider">AI Recommendation</p>
                        <p className="text-[10px] font-bold text-amber-500">Pesan khusus untuk Anda</p>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSpeak();
                        }}
                        className={`ml-auto w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${isSpeaking ? 'bg-zinc-950 text-amber-400 scale-110 shadow-lg shadow-zinc-200' : 'bg-zinc-50 text-zinc-400 hover:bg-zinc-100'}`}
                      >
                        {isSpeaking ? (
                          <div className="flex gap-0.5 items-center">
                            <div className="w-1 h-3 bg-amber-400 animate-bounce [animation-delay:-0.3s]" />
                            <div className="w-1 h-4 bg-amber-400 animate-bounce [animation-delay:-0.15s]" />
                            <div className="w-1 h-3 bg-amber-400 animate-bounce" />
                          </div>
                        ) : (
                          <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77zM16.5 12c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM3 9v6h4l5 5V4L7 9H3z" /></svg>
                        )}
                      </button>
                    </div>
                    <p className="text-[13px] font-semibold text-zinc-700 leading-relaxed">
                      "{personalNote}"
                    </p>
                    <div className="mt-5 pt-5 border-t border-zinc-50 flex items-center justify-between">
                      <p className="text-[11px] font-black text-zinc-400 uppercase tracking-widest">JITU AI Analyst</p>
                      <div className="flex -space-x-2">
                        {[1, 2, 3].map(i => (
                          <div key={i} className="w-5 h-5 rounded-full border-2 border-white bg-zinc-100 flex items-center justify-center">
                            <div className="w-2 h-2 rounded-full bg-amber-400 opacity-50" />
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Actions: Re-analyze & Share */}
            <div className="space-y-3 mt-4 mb-10">
              <button
                onClick={() => {
                  const text = `🚀 *ANALISIS BISNIS JITU AI*\n-------------------------\n\n✨ *Pesan dari AI:*\n"${personalNote}"\n\n📊 *Insight Penting:*\n🔥 Jam Teramai: ${peakHour || '-'}\n📈 Tren: ${insights[0]?.headline || '-'}\n✅ Strategi: ${insights[1]?.steps?.[0]?.text || '-'}\n\n_Generated by JITU UMKM AI_`;
                  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank");
                }}
                className="w-full bg-[#25D366] text-white font-black text-[15px] py-4.5 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-green-200 active:scale-95 transition-all"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" /></svg>
                Bagikan ke WhatsApp
              </button>
              <button
                onClick={() => setState("idle")}
                className="w-full bg-zinc-100 text-zinc-500 font-bold text-[13px] py-4 rounded-2xl active:scale-95 transition-all"
              >
                Analisis Ulang Data Terbaru
              </button>
            </div>
          </div>
        )}

      </div>
      <NavBot />
    </main>
  );
}
