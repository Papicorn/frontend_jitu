"use client";

import Image from "next/image"
import { useEffect, useState } from "react"

const getOwnerNameFromStorage = (): string => {
    if (typeof window === "undefined") return "Pengguna"

    try {
        const savedData = window.localStorage.getItem("jitu_app_settings")
        if (savedData) {
            const parsed = JSON.parse(savedData)
            if (parsed.ownerName) {
                return parsed.ownerName
            }
        }
    } catch (err) {
        console.error("Gagal baca pengaturan:", err)
    }
    return "Pengguna"
}

export default function Welcomer() {
    const [ownerName, setOwnerName] = useState(() => getOwnerNameFromStorage())

    const refreshName = () => {
        setOwnerName(getOwnerNameFromStorage());
    }

    useEffect(() => {
        window.addEventListener("jitu-force-reload-pos", refreshName);
        return () => window.removeEventListener("jitu-force-reload-pos", refreshName);
    }, []);

    return (
        <div className="w-full relative z-20 -mt-8">
            <div id="tutorial-welcomer" className="bg-white/95 backdrop-blur-md shadow-[0_15px_40px_rgba(0,0,0,0.06)] rounded-[2rem] p-6 border border-white/50 flex items-center justify-between relative overflow-hidden">
                <nav className="flex items-center gap-4 relative z-10">
                    <div className="flex flex-col">
                        <span className="text-[10px] text-zinc-400 font-extrabold uppercase tracking-widest mb-0.5">Hello, Boss!</span>
                        <h2 className="text-xl font-black text-zinc-900 tracking-tight leading-none">{ownerName}</h2>
                    </div>
                </nav>

                <div className="absolute -right-2 top-12 -translate-y-1/2 w-30 h-30 pointer-events-none">
                    {/* <div className="absolute inset-0 bg-amber-400/10 rounded-full blur-3xl scale-150"></div> */}
                    <Image
                        src={`/assets/image/toko_ilus.png`}
                        alt="Shop Illustration"
                        fill
                        className="object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.15)] -rotate-6 group-hover:rotate-0 transition-transform duration-1000"
                    />
                </div>
            </div>
        </div>
    )
}