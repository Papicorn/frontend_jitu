import Image from "next/image";
import Link from "next/link";

export default function NavigationDashboard() {
  return (
    <nav id="tutorial-navigation" className="w-full mt-2">
      <div className="grid grid-cols-2 gap-4">
        {/* Hub Item: Bahan Baku */}
        <div className="bg-white rounded-[2rem] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-zinc-100 flex flex-col items-start gap-4 cursor-pointer active:scale-95 transition-all group overflow-hidden relative">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#FBCA24]/10 rounded-bl-[4rem] -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <div className="w-12 h-12 rounded-2xl bg-[#FBCA24] shadow-lg shadow-[#FBCA24]/30 flex items-center justify-center relative z-10">
            <div className="relative w-6 h-6 brightness-0 invert">
              <Image src={`/assets/image/bahan_baku.svg`} className="object-contain" alt="bahan baku" fill />
            </div>
          </div>
          <div className="flex flex-col relative z-10 text-left">
            <span className="text-sm font-black text-zinc-900 leading-tight">Bahan Baku</span>
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">Stok Inventori</span>
          </div>
        </div>
        
        {/* Hub Item: Keuangan */}
        <Link href="/laporan" className="bg-white rounded-[2rem] p-5 shadow-[0_10px_30px_rgba(0,0,0,0.04)] border border-zinc-100 flex flex-col items-start gap-4 cursor-pointer active:scale-95 transition-all group overflow-hidden relative">
          <div className="absolute top-0 right-0 w-24 h-24 bg-[#FBCA24]/10 rounded-bl-[4rem] -mr-8 -mt-8 transition-transform group-hover:scale-110" />
          <div className="w-12 h-12 rounded-2xl bg-[#FBCA24] shadow-lg shadow-[#FBCA24]/30 flex items-center justify-center relative z-10">
            <div className="relative w-6 h-6 brightness-0 invert">
              <Image src={`/assets/image/catat_keuangan.svg`} className="object-contain" alt="catat keuangan" fill />
            </div>
          </div>
          <div className="flex flex-col relative z-10 text-left">
            <span className="text-sm font-black text-zinc-900 leading-tight">Keuangan</span>
            <span className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider mt-0.5">Alur Kas</span>
          </div>
        </Link>
      </div>
    </nav>
  );
}