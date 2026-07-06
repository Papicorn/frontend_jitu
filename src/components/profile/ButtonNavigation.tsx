import Link from "next/link"
import Image from "next/image"

export default function ButtonNavigation() {
    return (
        <div className="w-full space-y-6">
            {/* Primary Navigation Group */}
            <div className="bg-white rounded-[2rem] shadow-sm border border-zinc-200/60 overflow-hidden">
                <Link href="/profile/pengaturan" className="group block active:bg-zinc-50 transition-colors">
                    <div className="px-5 py-4 flex items-center justify-between">
                        <div className="flex items-center">
                            <div className="relative w-9 h-9 bg-zinc-100 rounded-xl flex items-center justify-center mr-4 group-hover:bg-amber-100 transition-colors">
                                <div className="relative w-5 h-5">
                                    <Image src="/assets/image/profiles.png" alt="Profile icon" fill className="opacity-70 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                            <span className="text-[14px] font-bold text-zinc-700">Pengaturan Aplikasi</span>
                        </div>
                        <svg className="w-4 h-4 text-zinc-300 group-hover:text-amber-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </div>
                </Link>
                
                <div className="h-[1px] bg-zinc-100 ml-16" />

                <Link href="/laporan/konsinyasi" className="group block active:bg-zinc-50 transition-colors">
                    <div className="px-5 py-4 flex items-center justify-between">
                        <div className="flex items-center">
                            <div className="relative w-9 h-9 bg-zinc-100 rounded-xl flex items-center justify-center mr-4 group-hover:bg-blue-100 transition-colors">
                                <div className="relative w-5 h-5">
                                    <Image src="/assets/image/bahan-baku.svg" alt="Bahan Baku icon" fill className="opacity-70 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                            <span className="text-[14px] font-bold text-zinc-700">Manajemen Bahan Baku</span>
                        </div>
                        <svg className="w-4 h-4 text-zinc-300 group-hover:text-blue-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </div>
                </Link>
            </div>

            {/* Logout Group */}
            <div className="bg-white rounded-[2rem] shadow-sm border border-zinc-200/60 overflow-hidden">
                <Link href="/auth/logout" className="group block active:bg-rose-50 transition-colors">
                    <div className="px-5 py-4 flex items-center justify-between">
                        <div className="flex items-center">
                            <div className="relative w-9 h-9 bg-rose-50 rounded-xl flex items-center justify-center mr-4 group-hover:bg-rose-100 transition-colors">
                                <div className="relative w-5 h-5">
                                    <Image src="/assets/image/leave.svg" alt="Leave icon" fill className="opacity-70 group-hover:opacity-100 transition-opacity" />
                                </div>
                            </div>
                            <span className="text-[14px] font-bold text-rose-600">Keluar Sistem</span>
                        </div>
                        <svg className="w-4 h-4 text-rose-200 group-hover:text-rose-500 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                    </div>
                </Link>
            </div>
        </div>
    )
}