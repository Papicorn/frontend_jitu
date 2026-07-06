"use client";

import { FormEvent, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { CONFIG } from "../../../lib/config";

const AUTH_TOKEN_KEY = "jitu_auth_token";
const AUTH_USER_KEY = "jitu_auth_user";

export default function InputLogin() {
  const router = useRouter();

  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [activationCode, setActivationCode] = useState("");
  const [loginStatus, setLoginStatus] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const [deviceId, setDeviceId] = useState("");
  const [isActivated, setIsActivated] = useState(false);

  useEffect(() => {
    // Check if already logged in
    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    if (token) {
      router.replace("/dashboard");
      return;
    }

    let storedId = window.localStorage.getItem("jitu_device_id");
    if (!storedId) {
      storedId = "dev_" + Math.random().toString(36).substring(2, 15);
      window.localStorage.setItem("jitu_device_id", storedId);
    }
    setDeviceId(storedId);

    const activatedStatus = window.localStorage.getItem("jitu_device_activated");
    if (activatedStatus === "true") {
      setIsActivated(true);
    }
  }, [router]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setLoginStatus("");
    setIsLoading(true);

    try {
      const response = await fetch(CONFIG.ENDPOINTS.LOGIN, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          password,
          device_id: deviceId,
          device_name: navigator.userAgent.slice(0, 50), // Ambil context dasar device
          activation_code: activationCode
        }),
      });

      const data = await response.json();

      if (!response.ok || !data?.token) {
        // Jika ganti akun, backend tidak akan mengenali device_id ini sebagai milik akun baru.
        // Backend akan mengembalikan needsActivation: true.
        // Maka kita wajib "buka gembok" field activationCode agar user bisa mengisi kodenya.
        if (data?.needsActivation) {
          setIsActivated(false);
          window.localStorage.removeItem("jitu_device_activated");
        }
        throw new Error(data?.message || "Login gagal, periksa kembali data Anda.");
      }

      const token = data.token;
      window.localStorage.setItem(AUTH_TOKEN_KEY, token);
      window.localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user ?? {}));

      // Jika berhasil tembus, anggap device ini teraktivasi
      window.localStorage.setItem("jitu_device_activated", "true");
      setIsActivated(true);

      setLoginStatus("Berhasil masuk. Memuat data...");

      // AUTO-PULL SYNC DATA (Database -> LocalStorage)
      try {
        const pullRes = await fetch(CONFIG.ENDPOINTS.SYNC_PULL, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (pullRes.ok) {
          const pullData = await pullRes.json();
          if (pullData.success && pullData.data) {
            const { settings, products, stores, product_stores, transactions } = pullData.data;

            let currentSettings: any = {};
            try {
              const rawSettings = window.localStorage.getItem("jitu_app_settings");
              if (rawSettings) currentSettings = JSON.parse(rawSettings);
            } catch (e) { }

            const updatedSettings = {
              ...currentSettings,
              storeName: settings?.storeName || currentSettings.storeName || "",
              ownerName: settings?.ownerName || data.user?.full_name || currentSettings.ownerName || "",
              ownerEmail: settings?.ownerEmail || data.user?.email || currentSettings.ownerEmail || "",
              ownerPhone: settings?.ownerPhone || data.user?.phone || currentSettings.ownerPhone || "",
              profilePhoto: settings?.profilePhoto || currentSettings.profilePhoto || "",
            };

            const mappedProducts = (Array.isArray(products) ? products : []).map((p: any) => ({
              ...p,
              id: p.id || Date.now() + Math.random(),
              nama_produk: p.product_name || p.nama_produk || "",
              deskripsi: p.description || p.deskripsi || "",
              kategori: p.category || p.kategori || "",
              satuan: p.unit || p.satuan || "",
              harga_jual: Number(p.price || p.harga_jual || p.harga || 0),
              stok: Number(p.stock || p.stok || 0),
              gambar_base64: p.image_path || p.gambar_base64 || null,
            }));

            const mappedStores = (Array.isArray(stores) ? stores : []).map((s: any) => ({
              ...s,
              id: s.id || s.store_id || Date.now() + Math.random(),
              nama_toko: s.store_name || s.nama_toko || "",
              pemilik: s.owner_name || s.pemilik || "",
              telp: s.phone || s.telp || "",
              alamat: s.address || s.alamat || "",
            }));

            const mappedProductStores = (Array.isArray(product_stores) ? product_stores : []).map((ps: any) => ({
              ...ps,
              id: ps.id || ps.ps_id || Date.now() + Math.random(),
            }));

            const mappedTransactions = (Array.isArray(transactions) ? transactions : []).map((t: any) => {
              if (Array.isArray(t.items)) return t;
              return {
                ...t,
                id: t.id || t.sale_id || Date.now() + Math.random(),
                tanggal: t.sale_date || t.tanggal || "",
                qty: Number(t.quantity_sold || t.qty || 1),
                total: Number(t.total_price || t.total || 0),
              };
            });

            window.localStorage.setItem("jitu_app_settings", JSON.stringify(updatedSettings));
            window.localStorage.setItem("jitu_products", JSON.stringify(mappedProducts));
            window.localStorage.setItem("jitu_consignment_stores", JSON.stringify(mappedStores));
            window.localStorage.setItem("jitu_consignment_titipan", JSON.stringify(mappedProductStores));
            window.localStorage.setItem("jitu_pos_transactions", JSON.stringify(mappedTransactions));
          }
        }
      } catch (pullErr) {
        console.warn("[SYNC PULL] Gagal menarik data:", pullErr);
      }

      router.push("/dashboard");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Terjadi kesalahan saat login";
      setLoginStatus(message);
    } finally {
      setIsLoading(false);
    }
  };

  const isSuccess = loginStatus.includes("Berhasil");

  return (
    <div className="w-full h-full bg-white rounded-t-[36px] md:rounded-none px-7 shadow-[0_-4px_24px_rgba(0,0,0,0.06)] md:shadow-none overflow-y-auto">
      <div className="min-h-full flex flex-col py-10 md:py-16">
        <div className="w-full max-w-sm mx-auto my-auto">

        {/* Heading */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-zinc-900 tracking-tight">Masuk</h1>
          <p className="text-sm text-zinc-400 mt-1">Kelola bisnis Anda dengan JITU</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">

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
              autoComplete="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/20 transition-all"
            />
          </div>

          {/* Password Field */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label htmlFor="password" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Kata Sandi
              </label>
              <span className="text-xs font-medium text-amber-600 hover:text-amber-700 cursor-pointer transition-colors">
                Lupa sandi?
              </span>
            </div>
            <input
              type="password"
              id="password"
              name="password"
              placeholder="••••••••"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-zinc-800 placeholder:text-zinc-300 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/20 transition-all"
            />
          </div>

          {/* Activation Code Field */}
          <div className="space-y-1.5 pt-2 border-t border-zinc-100">
            <div className="flex justify-between items-center">
              <label htmlFor="activationCode" className="text-xs font-semibold text-zinc-500 uppercase tracking-wider">
                Kode Aktivasi
              </label>
              {isActivated && (
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full inline-flex items-center gap-1 border border-emerald-100">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                  Perangkat Aktif
                </span>
              )}
            </div>

            <input
              type="text"
              id="activationCode"
              name="activationCode"
              placeholder={isActivated ? "Hanya diisi jika ubah perangkat / reset" : "Masukkan Kode dari Admin (Jika Perangkat Baru)"}
              value={activationCode}
              disabled={isActivated ? true : false}
              onChange={(e) => setActivationCode(e.target.value)}
              className={`w-full bg-zinc-50 border border-zinc-200 rounded-2xl px-5 py-3.5 text-sm font-medium text-zinc-800 placeholder:text-zinc-300/80 outline-none focus:border-amber-400 focus:bg-white focus:ring-2 focus:ring-amber-400/20 transition-all ${isActivated ? "opacity-70 focus:opacity-100 placeholder:text-xs" : ""}`}
            />
            {!isActivated && (
              <p className="text-[10px] text-zinc-400 font-medium ml-1">Wajib diisi jika Anda login di perangkat ini untuk bertama kalinya.</p>
            )}
          </div>

          {/* Status Message */}
          {loginStatus && (
            <div className={`text-xs font-medium px-4 py-3 rounded-xl border ${isSuccess
                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                : "bg-red-50 text-red-600 border-red-100"
              }`}>
              {loginStatus}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-amber-400 hover:bg-amber-500 active:scale-[0.98] text-zinc-900 font-bold text-sm py-4 rounded-2xl transition-all shadow-sm shadow-amber-400/30 disabled:opacity-60 disabled:cursor-not-allowed mt-2"
          >
            {isLoading ? "Memeriksa..." : "Masuk"}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-8">
          <div className="flex-1 h-px bg-zinc-100" />
          <span className="text-xs text-zinc-300 font-medium">atau</span>
          <div className="flex-1 h-px bg-zinc-100" />
        </div>

        {/* Register Link */}
        <p className="text-center text-sm text-zinc-400">
          Belum punya akun?{" "}
          <Link href="/auth/register" className="text-amber-600 hover:text-amber-700 font-semibold transition-colors">
            Daftar gratis
          </Link>
        </p>

        </div>
      </div>
    </div>
  );
}
