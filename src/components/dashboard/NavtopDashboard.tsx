"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import SyncModal from "./SyncModal";

type NavtopDashboardProps = {
  title: string;
  showBackButton?: boolean;
  backUrl?: string;
};

const SETTINGS_KEY = "jitu_app_settings";
const DEFAULT_PROFILE_IMAGE = "/assets/image/profile.png";

export default function NavtopDashboard({ title, showBackButton = false, backUrl = "/" }: NavtopDashboardProps) {
  const [profileImage, setProfileImage] = useState(DEFAULT_PROFILE_IMAGE);
  const [displayName, setDisplayName] = useState("Mitra JITU");
  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);

  const loadSettings = () => {
    try {
      const raw = window.localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;

      const parsed = JSON.parse(raw);
      if (parsed?.profilePhoto) {
        setProfileImage(parsed.profilePhoto);
      }

      // Prioritize storeName, then Mitra JITU fallback
      if (parsed?.storeName && parsed.storeName.trim() !== "") {
        setDisplayName(parsed.storeName);
      } else {
        setDisplayName("Mitra JITU");
      }
    } catch (err) {
      console.error("Failed to load settings in Navtop", err);
    }
  };

  useEffect(() => {
    loadSettings();

    window.addEventListener("jitu-force-reload-pos", loadSettings);
    return () => window.removeEventListener("jitu-force-reload-pos", loadSettings);
  }, []);

  return (
    <>
      <div id="tutorial-navtop" className="bg-gradient-to-r from-[#FBCA24] to-[#FBBF24] w-full pt-4 pb-5 rounded-b-[1.5rem] md:rounded-none shadow-[0_4px_20px_rgba(251,202,36,0.1)] relative">
        <div className="w-full max-w-[430px] sm:max-w-[720px] lg:max-w-none lg:px-8 px-5 mx-auto flex items-center justify-between relative z-10">

          <div className="flex items-center gap-3">
            {showBackButton && (
              <Link href={backUrl} className="active:scale-90 transition-all">
                <div className="bg-white/30 p-1.5 rounded-lg backdrop-blur-md border border-white/20">
                  <Image src="/assets/image/arrow_left.svg" width={18} height={18} alt="Back" className="brightness-0 invert" />
                </div>
              </Link>
            )}
            <div className="flex flex-col">
              <span className="text-[10px] text-white/90 font-black uppercase tracking-[0.2em] leading-none mb-1">Bisnis, {displayName}</span>
              <h1 className="text-lg font-black text-white tracking-tighter uppercase leading-none drop-shadow-sm">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {!showBackButton && (
              <>
                <div
                  onClick={() => {
                    const event = new CustomEvent("jitu-restart-tutorial");
                    window.dispatchEvent(event);
                  }}
                  className="relative w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center border border-white/20 backdrop-blur-sm group active:scale-90 transition-all cursor-pointer overflow-hidden"
                  title="Ulangi Tur Tutorial"
                >
                  <div className="absolute inset-0 bg-white/20 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full blur-xl"></div>
                  <svg className="w-5 h-5 text-white opacity-90 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 11V7m0 4v4m0-4h4m-4 0H8" />
                  </svg>
                  <span className="absolute -top-1 -right-1 w-2 h-2 bg-amber-400 rounded-full animate-ping"></span>
                </div>

                <div
                  onClick={() => setIsSyncModalOpen(true)}
                  className="relative w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center border border-white/20 backdrop-blur-sm group active:scale-90 transition-all cursor-pointer overflow-hidden"
                >
                  <div className="absolute inset-0 bg-white/20 scale-0 group-hover:scale-100 transition-transform duration-500 rounded-full blur-xl"></div>
                  <svg className="w-5 h-5 text-white opacity-90 relative z-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-sky-400 rounded-full shadow-[0_0_8px_rgba(56,189,248,0.8)] animate-pulse"></span>
                </div>
              </>
            )}

            <Link href="/profile" className="active:scale-95 transition-all">
              <div className="relative w-11 h-11 rounded-xl p-0.5 shadow-md border-2 border-white/60 overflow-hidden bg-white/20 backdrop-blur-md">
                <Image src={profileImage} fill className="object-cover rounded-[0.6rem]" alt="Profile" />
              </div>
            </Link>
          </div>

        </div>
      </div>

      <SyncModal isOpen={isSyncModalOpen} onClose={() => setIsSyncModalOpen(false)} />
    </>
  );
}
