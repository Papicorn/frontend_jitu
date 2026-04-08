# 📚 Tutorial Mode Pattern (JITU UMKM)

Dokumentasi ini menjelaskan cara membuat komponen yang **Sembunyi saat Normal (Kosong)** tapi **Muncul saat Tutorial** agar tidak merusak alur panduan interaktif.

## 1. Mekanisme Kerja
Sistem menggunakan **Custom Event** global bernama `jitu-tutorial-toggle`.

1. **OnboardingTutorial**: Mengirim sinyal `{ active: true/false }` lewat event ini.
2. **Komponen Target**: Mendengarkan sinyal tersebut dan menyimpannya di `state` (misal: `isTutorialActive`).

## 2. Cara Implementasi di Komponen Baru

Ikuti snippet standar ini saat Anda membuat komponen dashboard baru:

```tsx
import { useState, useEffect } from "react";

export default function MyNewComponent() {
  const [data, setData] = useState([]); // Data asli Anda
  const [isTutorialActive, setIsTutorialActive] = useState(false);

  useEffect(() => {
    // 1. Daftarkan pendengar Sinyal Tutorial
    const handleTutorial = (e: any) => setIsTutorialActive(e.detail.active);
    window.addEventListener("jitu-tutorial-toggle", handleTutorial as EventListener);
    
    return () => {
      // Jangan lupa dihapus saat komponen unmount
      window.removeEventListener("jitu-tutorial-toggle", handleTutorial as EventListener);
    };
  }, []);

  // 2. LOGIKA KUNCI: Sembunyi total jika (data kosong & bukan tutorial)
  if (data.length === 0 && !isTutorialActive) return null;

  return (
    // 3. Pasang ID Tutorial di Div Paling Luar
    <div id="tutorial-id-baru">
       <h3 className="text-sm font-bold">Judul Komponen</h3>
       
       <div className="flex flex-col gap-2">
         {data.length === 0 ? (
            // 4. Tampilan DUMMY/PREVIEW (Hanya muncul saat Tutorial Aktif)
            <div className="bg-zinc-50 border border-dashed rounded-xl p-6 text-center opacity-70">
               <p className="text-xs font-bold text-zinc-500 italic">"Dummy Preview Tutorial"</p>
               <p className="text-[10px] text-zinc-400 mt-1">Data asli akan tampil di sini setelah transaksi pertama.</p>
            </div>
         ) : (
            // 5. Tampilan DATA ASLI
            data.map(item => (
               <div key={item.id}>Konten Asli: {item.nama}</div>
            ))
         )}
       </div>
    </div>
  );
}
```

## 3. Daftar ID Tutorial Terdaftar
Pastikan `id` pada elemen `div` utama komponen baru Anda sesuai dengan rute di `OnboardingTutorial.tsx`. Saat ini daftar rutenya adalah:
- `tutorial-navtop` (Header)
- `tutorial-welcomer` (Profil Singkat)
- `tutorial-navigation` (Menu Tombol Cepat)
- `tutorial-recent` (Performa Hari Ini)
- `tutorial-top-products` (Ranking Produk)
- `tutorial-grafik` (Analisis Grafik)
- `tutorial-consignee` (Monitoring Titipan)
- `tutorial-alerts` (Pemberitahuan Bisnis)
- `tutorial-navbot` (Navigasi Bawah)

---
> [!TIP]
> **Kenapa pakai cara ini?** Agar user baru tidak bingung melihat dashboard kosong melompong saat pertama kali gabung, tapi tetap menjaga UX "Clean" untuk user lama yang memang tidak memiliki peringatan/titipan aktif.
