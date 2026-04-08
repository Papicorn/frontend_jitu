"use client";

import Image from "next/image"
import { useState } from "react"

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
    const [ownerName] = useState(() => getOwnerNameFromStorage())

    return (
        <>
            <div className="w-full">
                <div className="flex justify-between space-x-3">
                    <div className="w-full text-sm shadow-sm bg-white text-zinc-700 p-3 rounded-lg ">Halo, <b>{ownerName}</b></div>
                    <div className="shadow-sm px-2 rounded-lg bg-white content-center"><Image src={`/assets/image/bell.svg`} alt="Bell" width={34} height={100} /></div>
                </div>
            </div>
        </>
    )
}