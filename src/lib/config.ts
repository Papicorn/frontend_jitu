/**
 * Konfigurasi Aplikasi JITU UMKM
 * Gunakan file .env.local untuk mengubah nilai variabel ini saat development.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "https://be.jitubisnis.my.id";

export const CONFIG = {
  // Base URL untuk API Backend
  API_URL: API_BASE_URL,

  // Endpoint spesifik
  ENDPOINTS: {
    LOGIN: `${API_BASE_URL}/api/login`,
    SYNC_PULL: `${API_BASE_URL}/api/sync/pull`,
    SYNC_POS: `${API_BASE_URL}/api/sync/pos`,
    ACTIVATE: `${API_BASE_URL}/api/activate`,
    CONSIGNORS: `${API_BASE_URL}/api/consignors`,
    AI_ANALYZE: `${API_BASE_URL}/api/ai/analyze`,
  },

  // Helper untuk mendapatkan URL dinamis (mirip logic lama di syncEngine)
  getApiUrl: (path: string) => {
    // Jika path sudah diawali /api, jangan tambahkan lagi
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${API_BASE_URL}${cleanPath}`;
  }
};
