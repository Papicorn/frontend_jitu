import Link from "next/link"

export default function NavigationProdukPOS() {
    return (
        <div className="w-full mb-2">
            <div className="flex bg-zinc-200/50 p-1 rounded-full shadow-inner border border-white/50 backdrop-blur-md">
                <Link href="/produk/konsinyasi" className="flex-1 text-center py-2.5 rounded-full text-zinc-500 font-semibold text-sm hover:text-zinc-700 transition-all">
                    Titip Produk
                </Link>
                <div className="flex-1 text-center py-2.5 rounded-full bg-white shadow-md shadow-zinc-200/40 text-zinc-900 font-extrabold text-sm border border-zinc-100 cursor-default">
                    Stok Produk
                </div>
            </div>
        </div>
    )
}