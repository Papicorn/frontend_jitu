"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { CONFIG } from "../../../lib/config";

const BACKEND_URL = `${CONFIG.API_URL}/api`;

export default function InputRegister() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [registerStatus, setRegisterStatus] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setRegisterStatus("");

    if (!agreedToTerms) {
      setRegisterStatus("Anda harus menyetujui Syarat dan Ketentuan.");
      return;
    }

    if (password !== confirmPassword) {
      setRegisterStatus("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setIsLoading(true);

    try {
      // Register consignor
      const registerResp = await fetch(`${BACKEND_URL}/consignors`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          full_name: fullName,
          email,
          password,
          phone,
        }),
      });

      const registerData = await registerResp.json();

      if (!registerResp.ok || !registerData?.success) {
        throw new Error(registerData?.error || "Registrasi gagal");
      }

      setRegisterStatus(
        "Registrasi berhasil! Mengarahkan ke halaman login..."
      );
      setTimeout(() => router.push("/auth/login"), 1500);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Terjadi kesalahan saat registrasi";
      setRegisterStatus(`Registrasi gagal: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-white rounded-t-[36px] md:rounded-none px-7 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] md:shadow-none overflow-y-auto">
      <div className="min-h-full flex flex-col py-10 md:py-16">
        <div className="w-full max-w-sm mx-auto my-auto">
        
        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Daftar</h1>
          <p className="text-sm text-zinc-400 mt-1">Mulai kelola bisnis Anda dengan JITU</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          
          {/* Nama Lengkap Field */}
          <div className="space-y-1.5">
            <label htmlFor="nama-lengkap" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Nama Lengkap
            </label>
            <input
              type="text"
              id="nama-lengkap"
              name="nama-lengkap"
              placeholder="Nama lengkap Anda"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/20 transition-all"
            />
          </div>

          {/* Phone Field */}
          <div className="space-y-1.5">
            <label htmlFor="telp" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Nomor Telepon
            </label>
            <input
              type="tel"
              id="telp"
              name="telp"
              placeholder="0812 3456 7890"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/20 transition-all"
            />
          </div>

          {/* Email Field */}
          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Email
            </label>
            <input
              type="email"
              id="email"
              name="email"
              placeholder="nama@email.com"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/20 transition-all"
            />
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <label htmlFor="password" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Kata Sandi
            </label>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/20 transition-all"
            />
          </div>

          {/* Confirm Password Field */}
          <div className="space-y-1.5">
            <label htmlFor="confirm_password" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
              Konfirmasi Kata Sandi
            </label>
            <input
              type="password"
              id="confirm_password"
              name="confirm_password"
              placeholder="••••••••"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/20 transition-all"
            />
          </div>

          {/* Terms & Conditions Checkbox */}
          <label className="py-1 flex space-x-3 items-center cursor-pointer select-none">
            <input
              id="privacy"
              type="checkbox"
              className="hidden peer"
              checked={agreedToTerms}
              onChange={(e) => setAgreedToTerms(e.target.checked)}
            />
            <div className="w-5 h-5 border-2 border-zinc-300 rounded-lg peer-checked:bg-amber-400 peer-checked:border-amber-400 flex items-center justify-center transition-all shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-3.5 h-3.5 text-zinc-900 opacity-0 peer-checked:opacity-100 transition-all"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth="4"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <span className="text-sm text-zinc-500">
              Anda setuju dengan{" "}
              <span className="text-amber-600 font-semibold hover:text-amber-700">Syarat</span> dan{" "}
              <span className="text-amber-600 font-semibold hover:text-amber-700">Ketentuan</span> kami
            </span>
          </label>

          {/* Status Message */}
          {registerStatus && (
            <div className={`text-xs font-medium px-4 py-3 rounded-xl border ${registerStatus.includes("berhasil")
                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                : "bg-red-50 text-red-600 border-red-100"
              }`}>
              {registerStatus}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-amber-400 hover:bg-amber-500 active:scale-[0.98] text-zinc-900 font-bold text-sm py-4 rounded-2xl transition-all shadow-sm shadow-amber-400/30 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? "Mendaftar..." : "Buat Akun"}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-8">
          <div className="flex-1 h-px bg-zinc-100" />
          <span className="text-xs text-zinc-300 font-medium">atau</span>
          <div className="flex-1 h-px bg-zinc-100" />
        </div>

        {/* Login Link */}
        <p className="text-center text-sm text-zinc-400">
          Sudah punya akun?{" "}
          <Link href="/auth/login" className="text-amber-600 hover:text-amber-700 font-semibold transition-colors">
            Masuk
          </Link>
        </p>

        </div>
      </div>
    </div>
  );
}