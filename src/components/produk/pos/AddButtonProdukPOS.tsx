import Image from "next/image"
import Link from "next/link"

export default function AddButtonProdukPOS() {
    return (
        <div className="fixed bottom-28 z-40 flex justify-end w-full max-w-[430px] sm:max-w-[720px] lg:max-w-none lg:pr-8 pr-5 pointer-events-none left-1/2 -translate-x-1/2">
            <Link href='/produk/pos/tambah' className="group relative block active:scale-90 transition-transform duration-200 pointer-events-auto">
                <div className="absolute inset-0 bg-amber-400 rounded-full blur-md opacity-60 group-hover:opacity-100 transition-opacity"></div>
                <div className="relative bg-gradient-to-tr from-[#FFCA40] to-[#fce07e] rounded-full shadow-xl shadow-amber-500/30 p-4 border border-amber-300 flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-7 h-7 text-zinc-800">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                    </svg>
                </div>
            </Link>
        </div>
    )
}