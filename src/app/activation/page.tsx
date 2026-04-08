"use client";

import { FormEvent, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { CONFIG } from "@/lib/config";

const BACKEND_URL = `${CONFIG.API_URL}/api`;
const DEVICE_ID_KEY = "jitu_device_id";
const ACTIVATION_VERIFIED_KEY = "jitu_activation_verified";

function generateDeviceId(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

function getDeviceId(): string {
  if (typeof window === "undefined") return "";
  let deviceId = localStorage.getItem(DEVICE_ID_KEY);
  if (!deviceId) {
    deviceId = generateDeviceId();
    localStorage.setItem(DEVICE_ID_KEY, deviceId);
  }
  return deviceId;
}

function getDeviceName(): string {
  if (typeof navigator === "undefined") return "Unknown Device";
  const ua = navigator.userAgent;
  if (/Android/i.test(ua)) return "Android Browser";
  if (/iPhone|iPad|iPod/i.test(ua)) return "iOS Browser";
  if (/Windows/i.test(ua)) return "Windows Browser";
  if (/Mac/i.test(ua)) return "Mac Browser";
  if (/Linux/i.test(ua)) return "Linux Browser";
  return "Web Browser";
}

export default function ActivationPage() {
  const router = useRouter();
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [status, setStatus] = useState("");
  const [isError, setIsError] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckingDevice, setIsCheckingDevice] = useState(true);

  // Cek apakah device sudah diaktivasi
  useEffect(() => {
    const checkDevice = async () => {
      try {
        const deviceId = getDeviceId();
        const resp = await fetch(`${BACKEND_URL}/verify-activation`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ device_id: deviceId }),
        });
        const data = await resp.json();
        if (data?.activated) {
          localStorage.setItem(ACTIVATION_VERIFIED_KEY, "true");
          router.replace("/auth/login");
          return;
        }
      } catch {
        // Ignore - user perlu aktivasi manual
      }
      setIsCheckingDevice(false);
    };
    checkDevice();
  }, [router]);

  const handleActivate = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("");
    setIsError(false);
    setIsLoading(true);

    try {
      const deviceId = getDeviceId();
      const deviceName = getDeviceName();

      const resp = await fetch(`${BACKEND_URL}/activate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          code,
          device_id: deviceId,
          device_name: deviceName,
        }),
      });

      const data = await resp.json();

      if (!resp.ok || !data?.success) {
        setIsError(true);

        if (data?.devices_full) {
          setStatus(
            "Batas device tercapai (maks 2). Hapus device lama dari pengaturan profil terlebih dahulu."
          );
        } else {
          setStatus(data?.message || "Aktivasi gagal");
        }
        return;
      }

      localStorage.setItem(ACTIVATION_VERIFIED_KEY, "true");
      setIsError(false);
      setStatus("Aktivasi berhasil! Mengarahkan...");

      setTimeout(() => {
        router.replace("/auth/login");
      }, 1000);
    } catch (err) {
      setIsError(true);
      setStatus("Gagal terhubung ke server. Periksa koneksi internet Anda.");
    } finally {
      setIsLoading(false);
    }
  };

  if (isCheckingDevice) {
    return (
      <main className="min-h-dvh bg-[#FFCA40] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-white/30 border-t-white rounded-full animate-spin" />
          <p className="text-sm text-zinc-700">Memeriksa device...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-dvh bg-[#FFCA40] relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-72 h-72 bg-[#FFD966]/40 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#FFB800]/30 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl" />

      <div className="relative z-10 w-full max-w-[430px] px-5 sm:px-4 mx-auto flex flex-col items-center min-h-dvh">
        {/* Logo */}
        <div className="pt-20 pb-8 flex justify-center">
          <Image
            src="/assets/image/logo.png"
            alt="JITU Logo"
            width={180}
            height={72}
            priority
          />
        </div>

        {/* Card */}
        <div className="w-full bg-white/90 backdrop-blur-sm rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.15)] p-6 space-y-5">
          {/* Header */}
          <div className="text-center space-y-1.5">
            <div className="mx-auto w-14 h-14 bg-gradient-to-br from-[#FFCA40] to-[#FFB800] rounded-2xl flex items-center justify-center shadow-md mb-3">
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="white"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
            </div>

            <h1 className="text-xl font-bold text-zinc-800 tracking-tight">
              Aktivasi Device
            </h1>
            <p className="text-sm text-zinc-500 leading-relaxed">
              Masukkan nomor telepon dan kode aktivasi
              <br />
              untuk mengakses aplikasi di device ini.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleActivate} className="space-y-3.5">
            <div className="space-y-1.5">
              <label
                htmlFor="activation-phone"
                className="text-xs font-medium text-zinc-600 pl-1"
              >
                Nomor Telepon
              </label>
              <input
                id="activation-phone"
                type="text"
                placeholder="Contoh: 08xxxxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full text-sm text-zinc-700 py-3.5 px-4 rounded-xl bg-zinc-50 border border-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FFCA40]/50 focus:border-[#FFCA40] transition-all duration-200"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="activation-code"
                className="text-xs font-medium text-zinc-600 pl-1"
              >
                Kode Aktivasi
              </label>
              <input
                id="activation-code"
                type="password"
                placeholder="Masukkan kode aktivasi"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full text-sm text-zinc-700 py-3.5 px-4 rounded-xl bg-zinc-50 border border-zinc-200 placeholder-zinc-400 focus:outline-none focus:ring-2 focus:ring-[#FFCA40]/50 focus:border-[#FFCA40] transition-all duration-200 tracking-widest"
                required
                minLength={6}
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#FFCA40] to-[#FFB800] text-zinc-800 font-semibold text-sm shadow-md hover:shadow-lg active:shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer mt-2"
            >
              {isLoading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-zinc-600/30 border-t-zinc-700 rounded-full animate-spin" />
                  Memproses...
                </span>
              ) : (
                "Aktivasi Sekarang"
              )}
            </button>
          </form>

          {/* Status message */}
          {status && (
            <div
              className={`text-xs rounded-xl p-3.5 text-center font-medium transition-all duration-300 ${
                isError
                  ? "bg-red-50 text-red-600 border border-red-200"
                  : "bg-emerald-50 text-emerald-600 border border-emerald-200"
              }`}
            >
              {status}
            </div>
          )}
        </div>

        {/* Footer note */}
        <div className="mt-6 pb-10 text-center space-y-4">
          <p className="text-xs text-zinc-600/80">
            Setiap akun dapat digunakan di maksimal{" "}
            <span className="font-semibold">2 device</span>.
          </p>
        </div>
      </div>
    </main>
  );
}
