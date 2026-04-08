"use client";

import { ChangeEvent, useState } from "react";
import Image from "next/image";

const SEARCH_EVENT = "pos-search-term";

export default function SearchFilterKonPos() {
  const [value, setValue] = useState("");

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const nextValue = event.target.value;
    setValue(nextValue);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent<string>(SEARCH_EVENT, { detail: nextValue })
      );
    }
  };

  return (
    <div className="w-full">
      <div className="bg-white/80 backdrop-blur-md border border-zinc-200/60 shadow-sm shadow-zinc-200/20 rounded-2xl py-3.5 px-5 flex justify-between items-center transition-all focus-within:bg-white focus-within:border-amber-400 focus-within:ring-4 focus-within:ring-amber-500/10">
        <input
          type="text"
          className="w-full bg-transparent outline-none text-[14px] text-zinc-700 font-semibold placeholder:text-zinc-400"
          name="search"
          id="search"
          placeholder="Cari transaksi POS..."
          value={value}
          onChange={handleChange}
        />
        <div className="w-5 h-5 relative shrink-0 opacity-40">
          <Image src="/assets/image/filter.svg" fill alt="Cari" />
        </div>
      </div>
    </div>
  );
}
