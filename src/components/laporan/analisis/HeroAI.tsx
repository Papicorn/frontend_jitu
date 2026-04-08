"use client";

import Image from "next/image";

interface HeroAIProps {
    onAnalyze: () => void;
    isLoading: boolean;
}

export default function HeroAI({ onAnalyze, isLoading }: HeroAIProps) {
    return (
        <div className="w-full flex flex-col items-center py-10 px-6 space-y-12 animate-in fade-in duration-1000">
            {/* Intelligent AI Core Illustration */}
            <div className="relative group">
                <div className="absolute inset-0 bg-amber-400/20 blur-[60px] rounded-full group-hover:bg-amber-300/30 transition-all duration-700 animate-pulse"></div>
                <div className="relative z-10 animate-[float_4s_ease-in-out_infinite]">
                    <Image 
                        src="/assets/image/ai-core.png" 
                        alt="AI Core" 
                        width={320} 
                        height={320} 
                        className="drop-shadow-2xl grayscale-[0.2] group-hover:grayscale-0 transition-all duration-500"
                    />
                </div>
            </div>

            {/* Messaging */}
            <div className="text-center space-y-3">
                <h2 className="text-2xl font-black text-zinc-900 tracking-tight leading-tight">
                    Mulai Analisis Bisnis <br/> <span className="text-amber-500">Pintar dengan AI</span>
                </h2>
                <p className="text-sm font-semibold text-zinc-400 max-w-[280px] mx-auto leading-relaxed">
                    AI JITU akan memproses data Anda untuk memberikan saran strategi, prediksi pasar, dan efisiensi stok.
                </p>
            </div>

            {/* CTA Button */}
            <button
                onClick={onAnalyze}
                disabled={isLoading}
                className="w-full max-w-[300px] relative overflow-hidden bg-gradient-to-tr from-amber-400 to-amber-500 text-zinc-950 px-8 py-5 rounded-[24px] font-black shadow-[0_15px_40px_rgba(255,202,64,0.3)] active:scale-95 hover:shadow-[0_20px_50px_rgba(255,202,64,0.5)] transition-all duration-500 text-[16px] group"
            >
                <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 pointer-events-none"></div>
                
                <div className="flex items-center justify-center gap-3 relative z-10">
                    {isLoading ? (
                        <>
                            <div className="w-5 h-5 border-4 border-zinc-950/20 border-t-zinc-950 rounded-full animate-spin"></div>
                            <span className="uppercase tracking-widest text-[13px]">Sedang Berpikir...</span>
                        </>
                    ) : (
                        <>
                            <span className="uppercase tracking-widest text-[13px]">Analisis Sekarang</span>
                            <span className="text-xl group-hover:rotate-12 transition-transform">⚡</span>
                        </>
                    )}
                </div>
            </button>

            {/* Feature Pills */}
            <div className="flex flex-wrap justify-center gap-3 pt-4 opacity-50 grayscale">
                {["Prediksi Pasar", "Optimasi Stok", "Saran Strategi", "Analisis Resiko"].map((tag) => (
                    <span key={tag} className="bg-zinc-100 text-[10px] font-black uppercase tracking-widest px-4 py-2 rounded-full text-zinc-500">
                        {tag}
                    </span>
                ))}
            </div>
        </div>
    );
}
