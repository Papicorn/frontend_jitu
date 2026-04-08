import Link from "next/link"

export default function NavigationKonsinyasiKon() {
    return (
        <div className="w-full">
            <div className="bg-zinc-100/80 p-1.5 rounded-[1.25rem] flex relative shadow-inner border border-zinc-200/50">
                <Link href="/transaksi/konsinyasi" className="flex-1 z-10 group block">
                    <div className="py-2.5 rounded-xl text-center transition-all duration-300 active:scale-95 group-hover:bg-zinc-200/50">
                        <p className="text-zinc-500 text-[13px] font-bold tracking-wide">Penitipan</p>
                    </div>
                </Link>
                <Link href="/transaksi/pos" className="flex-1 z-10 block cursor-default">
                    <div className="bg-white rounded-xl text-center py-2.5 shadow-sm shadow-zinc-200/50 border border-zinc-200/80 transition-all duration-300">
                        <p className="text-amber-600 text-[13px] font-extrabold tracking-wide">Kasir POS</p>
                    </div>
                </Link>
            </div>
        </div>
    )
}