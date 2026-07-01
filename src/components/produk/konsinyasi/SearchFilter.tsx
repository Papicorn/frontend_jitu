import Image from "next/image"
import Link from "next/link"

export default function SearchFilterProdukKon() {
    return (
        <div className="w-full flex items-center gap-3">
            <div className="flex-1 bg-white shadow-sm shadow-zinc-200/50 rounded-2xl py-2.5 px-4 flex items-center justify-between border border-zinc-100 focus-within:ring-4 focus-within:ring-amber-500/10 focus-within:border-amber-400 transition-all">
                <div className="flex items-center space-x-3 w-full">
                    <div className="w-4 h-4 text-zinc-400 shrink-0">
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor">
                           <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
                        </svg>
                    </div>
                    <input type="text" className="w-full focus:outline-0 text-zinc-800 placeholder-zinc-400 text-sm font-semibold bg-transparent" name="search" id="search" placeholder="Cari toko titipan..." autoComplete="off" />
                </div>
                <button className="w-8 h-8 relative flex items-center justify-center bg-zinc-50 rounded-xl hover:bg-amber-50 active:scale-95 transition-all shrink-0 ml-2 border border-zinc-100">
                    <div className="w-4 h-4 relative">
                        <Image src="/assets/image/filter.svg" fill alt="filter image" className="object-contain opacity-60" />
                    </div>
                </button>
            </div>
            
            <Link href="/produk/konsinyasi/tambah" className="bg-gradient-to-tr from-[#FFCA40] to-[#fce07e] text-zinc-800 font-extrabold text-sm border border-amber-300 rounded-2xl px-5 py-3 shadow-md shadow-amber-500/10 active:scale-95 hover:brightness-105 transition-all shrink-0 flex items-center gap-1.5 h-[48px]">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                </svg>
                <span>Tambah</span>
            </Link>
        </div>
    )
}