import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* Opsi konfigurasi utama */
  reactCompiler: true,

  // 1. Pindahkan allowedDevOrigins ke tingkat root (luar experimental)
  allowedDevOrigins: [
    "http://localhost:5665",
    "http://127.0.0.1:5665",
    "http://192.168.1.3:5665",
    "http://0.0.0",
    "http://45.207.157.248:5665",
  ],

  // 2. Jika Anda juga menggunakan Server Actions di IP tersebut, tambahkan ini
  experimental: {
    serverActions: {
      allowedOrigins: [
        "localhost:5665",
        "127.0.0.1:5665",
        "192.168.1.3:5665",
        "0.0.0.0:5665",
        "45.207.157.248:5665",
      ],
    },
  },
};

export default nextConfig;
