"use client";

import { useEffect, useRef, useState } from "react";
import { CONFIG } from "./config";

const AUTH_TOKEN_KEY = "jitu_auth_token";

/** 
 * Mendapatkan URL API secara dinamis dari file konfigurasi.
 */
function getApiUrl(endpoint: string): string {
  // Logic sekarang terpusat di CONFIG
  return CONFIG.getApiUrl(`api/sync/${endpoint}`);
}

interface SyncStatus {
  loading: boolean;
  lastSync: string | null;
  error: string | null;
}

export function useAutoSync(triggerOnMount = true) {
  const [status, setStatus] = useState<SyncStatus>({
    loading: false,
    lastSync: null,
    error: null,
  });

  const isPulling = useRef(false);
  const isPushing = useRef(false);

  const pullAndMerge = async (isManual = false) => {
    if (typeof window === "undefined") return;
    if (isPulling.current) return;

    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) return;

    isPulling.current = true;
    if (isManual) setStatus(prev => ({ ...prev, loading: true, error: null }));

    try {
      const url = getApiUrl("pull");
      console.log(`[SYNC] Pulling from: ${url} (Manual: ${isManual})`);

      const res = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) throw new Error("Gagal menarik data (Server Error)");

      const payload = await res.json();
      if (!payload.success || !payload.data) throw new Error("Format data cloud tidak valid");

      const dbData = payload.data;

      // ==========================================
      // SMART MERGE: PRODUCTS
      // ==========================================
      const rawLocalProducts = window.localStorage.getItem("jitu_products");
      let localProducts: any[] = [];
      if (rawLocalProducts) {
        try { localProducts = JSON.parse(rawLocalProducts); } catch { }
      }

      const dbProducts = Array.isArray(dbData.products) ? dbData.products : [];
      const dbProductIds = new Set();

      const lastPushSync = window.localStorage.getItem("jitu_last_sync_at");
      const lastPushTime = lastPushSync ? new Date(lastPushSync).getTime() : 0;
      
      const lastPullSync = window.localStorage.getItem("jitu_last_auto_pull");
      const lastPullTime = lastPullSync ? new Date(lastPullSync).getTime() : 0;

      // Base line sinkronisasi: ambil waktu terbaru antara Push terakhir atau Pull terakhir
      const lastSyncBaseline = Math.max(lastPushTime, lastPullTime);

      const mergedProducts = localProducts.map(lp => {
        const refKey = lp.product_code || String(lp.id);
        let dbMatched = dbProducts.find((dbp: any) =>
          dbp.product_code === refKey ||
          String(dbp.client_ref) === String(lp.id)
        );

        if (dbMatched) {
          dbProductIds.add(dbMatched.product_code);
          lp.product_code = dbMatched.product_code;
          lp.db_id = dbMatched.id;

          const dbTime = new Date(dbMatched.updated_at || 0).getTime();
          const localTime = new Date(lp.updated_at || 0).getTime();

          // FIX: Langsung bandingkan waktu Server vs Lokal. 
          // Jika Server lebih baru (selisih > 1s), berarti ada update di Cloud (misal dari device lain).
          const isServerNewer = dbTime > (localTime + 1000);

          // Update otomatis jika Server lebih baru, atau jika ini adalah Pull Manual.
          if (isServerNewer || isManual) {
            return {
              ...lp,
              id: lp.id || Date.now() + Math.floor(Math.random() * 1000),
              product_code: dbMatched.product_code,
              nama_produk: dbMatched.product_name,
              deskripsi: dbMatched.description,
              kategori: dbMatched.category,
              satuan: dbMatched.unit,
              harga_jual: Number(dbMatched.price),
              stok: Number(dbMatched.stock),
              gambar_base64: dbMatched.image_path,
              updated_at: dbMatched.updated_at
            };
          }
        }
        return lp;
      });

      const newItemsFromDb = dbProducts
        .filter((dbp: any) => !dbProductIds.has(dbp.product_code))
        .map((dbp: any) => ({
          id: Math.floor(Date.now() + Math.random() * 1000),
          product_code: dbp.product_code,
          nama_produk: dbp.product_name || "",
          deskripsi: dbp.description || "",
          kategori: dbp.category || "",
          satuan: dbp.unit || "",
          harga_jual: Number(dbp.price || 0),
          stok: Number(dbp.stock || 0),
          gambar_base64: dbp.image_path || null,
          updated_at: dbp.updated_at || new Date().toISOString()
        }));

      mergedProducts.push(...newItemsFromDb);
      window.localStorage.setItem("jitu_products", JSON.stringify(mergedProducts));

      // ==========================================
      // SMART MERGE: TRANSACTIONS
      // ==========================================
      const mappedTransactions = (Array.isArray(dbData.transactions) ? dbData.transactions : []).map((t: any) => {
        if (Array.isArray(t.items)) return t;
        return {
          ...t,
          id: t.id || t.sale_id || Date.now() + Math.random(),
          tanggal: t.sale_date || t.tanggal || "",
          qty: Number(t.quantity_sold || t.qty || 1),
          total: Number(t.total_price || t.total || 0),
        };
      });
      window.localStorage.setItem("jitu_pos_transactions", JSON.stringify(mappedTransactions));

      // ==========================================
      // SMART MERGE: STORES (TOKO)
      // ==========================================
      const rawLocalStores = window.localStorage.getItem("jitu_consignment_stores");
      let localStores: any[] = [];
      if (rawLocalStores) {
        try { localStores = JSON.parse(rawLocalStores); } catch {}
      }

      const dbStores = Array.isArray(dbData.stores) ? dbData.stores : [];
      const matchedDbIds = new Set<string>();

      const mergedStores = localStores.map(ls => {
        const dbMatched = dbStores.find((dbs: any) => 
          String(dbs.store_id) === String(ls.id) || (ls.nama_toko && dbs.store_name === ls.nama_toko)
        );
        if (dbMatched) {
          matchedDbIds.add(String(dbMatched.store_id));
          return {
            ...ls,
            id: String(dbMatched.store_id),
            nama_toko: dbMatched.store_name,
            lokasi_toko: dbMatched.address,
            pemilik: dbMatched.owner_name,
            kontak: dbMatched.phone,
            komisi_persen: dbMatched.commision_unit === 'persentase' ? Number(dbMatched.commision) : null,
            komisi_nominal: dbMatched.commision_unit === 'nominal' ? Number(dbMatched.commision) : null,
            updated_at: dbMatched.updated_at || dbMatched.created_at
          };
        }
        return ls;
      });

      dbStores.forEach((dbs: any) => {
        if (!matchedDbIds.has(String(dbs.store_id))) {
          mergedStores.push({
            id: String(dbs.store_id),
            nama_toko: dbs.store_name,
            lokasi_toko: dbs.address,
            pemilik: dbs.owner_name,
            kontak: dbs.phone,
            komisi_persen: dbs.commision_unit === 'persentase' ? Number(dbs.commision || 0) : null,
            komisi_nominal: dbs.commision_unit === 'nominal' ? Number(dbs.commision || 0) : null,
            created_at: dbs.created_at,
            updated_at: dbs.updated_at || dbs.created_at
          });
        }
      });
      window.localStorage.setItem("jitu_consignment_stores", JSON.stringify(mergedStores));

      // ==========================================
      // SMART MERGE: PRODUCT STORES (TITIPAN)
      // ==========================================
      const rawLocalTitipan = window.localStorage.getItem("jitu_consignment_titipan");
      let localTitipan: any[] = [];
      if (rawLocalTitipan) {
        try { localTitipan = JSON.parse(rawLocalTitipan); } catch {}
      }

      const dbTitipan = Array.isArray(dbData.product_stores) ? dbData.product_stores : [];
      const consolidatedMap = new Map<string, any>();

      // helper to unify fields
      const unify = (item: any) => {
          const productCode = String(item.product_code || item.productCode || "");
          const storeId = String(item.store_id || item.storeId || "");
          const isNumericId = Number.isFinite(Number(item.ps_id || item.id));
          const relatedProd = mergedProducts.find(p => String(p.product_code) === productCode);
          
          return {
            id: String(item.ps_id || item.id || ""),
            _isNumericId: isNumericId,
            storeId: storeId,
            product_code: productCode,
            produkId: relatedProd?.db_id || relatedProd?.id || item.produkId,
            produkNama: relatedProd?.nama_produk || item.produkNama || "Produk Pilihan",
            kategori: relatedProd?.kategori || item.kategori || "",
            satuan: relatedProd?.satuan || item.satuan || "",
            hargaJual: Number(relatedProd?.harga_jual || item.hargaJual || 0),
            stokTitip: Number(item.quantity || item.stokTitip || 0),
            estimasi: item.estimasi || "",
            status: (item.status === 'Terjual' || item.status === 'selesai' || item.status === 'Selesai') ? 'selesai' : 
                    (item.status === 'Dikembalikan' ? 'Kembali' : 'aktif'),
            soldQuantity: Number(item.sold_quantity || item.soldQuantity || 0),
            grossRevenue: Number(item.gross_revenue || item.grossRevenue || 0),
            netRevenue: Number(item.net_revenue || item.netRevenue || 0),
            komisiAmount: Number(item.komisi_amount || item.komisiAmount || 0),
            lossAmount: Number(item.loss_amount || item.lossAmount || 0),
            lossQuantity: Number(item.loss_quantity || item.lossQuantity || 0),
            remainingStockAction: item.remaining_stock_action || item.remainingStockAction || null,
            created_at: item.date_consigned || item.created_at,
            updated_at: item.updated_at
          };
      };

      // 1. Add all server items to map using their ps_id (Official Source of Truth)
      dbTitipan.forEach((dbt: any) => {
          const unified = unify(dbt);
          consolidatedMap.set(unified.id, unified);
      });

      // 2. Add local items, searching for matches if they don't have numeric IDs yet
      localTitipan.forEach((lt: any) => {
          const unified = unify(lt);
          
          if (unified._isNumericId) {
              // Known official record.
              const serverVersion = consolidatedMap.get(unified.id);
              if (serverVersion) {
                  // If server says 'selesai', we MUST follow server.
                  // If local is also 'selesai' but server is 'aktif', local can 'promote' it.
                  consolidatedMap.set(unified.id, {
                      ...unified, 
                      ...serverVersion, // Server data takes precedence for official records
                      // Exception: If server is still 'aktif' but local is 'selesai', 
                      // it means this device JUST finished it but hasn't pushed successfully or we want to keep the local completion.
                      status: serverVersion.status === 'selesai' ? 'selesai' : unified.status,
                      soldQuantity: serverVersion.status === 'selesai' ? serverVersion.soldQuantity : unified.soldQuantity,
                      grossRevenue: serverVersion.status === 'selesai' ? serverVersion.grossRevenue : unified.grossRevenue,
                      netRevenue: serverVersion.status === 'selesai' ? serverVersion.netRevenue : unified.netRevenue,
                      komisiAmount: serverVersion.status === 'selesai' ? serverVersion.komisiAmount : unified.komisiAmount,
                  });
              } else {
                  // Official record but not in this sync batch (unlikely with full sync)
                  consolidatedMap.set(unified.id, unified);
              }
          } else {
              // Local draft (string ID). Try to find an "Active" match on server to merge
              const serverMatch = Array.from(consolidatedMap.values()).find(s => 
                  s.product_code === unified.product_code && 
                  s.storeId === unified.storeId &&
                  s._isNumericId
              );

              if (serverMatch) {
                  // Merge local draft into server's official record
                  consolidatedMap.set(serverMatch.id, { ...serverMatch, ...unified, id: serverMatch.id });
              } else {
                  // Truly new draft, add as its own entry
                  consolidatedMap.set(unified.id, unified);
              }
          }
      });

      // Clean up internal _isNumericId field before saving
      const finalTitipanList = Array.from(consolidatedMap.values()).map(({ _isNumericId, ...rest }) => rest);
      window.localStorage.setItem("jitu_consignment_titipan", JSON.stringify(finalTitipanList));

      const lastNow = new Date().toISOString();
      window.localStorage.setItem("jitu_last_auto_pull", lastNow);
      setStatus({ loading: false, error: null, lastSync: lastNow });

      window.dispatchEvent(new Event("jitu-force-reload-pos"));
      console.log("[AUTO-SYNC] UI Notified for Refresh.");

    } catch (err: any) {
      console.warn(`[SYNC-PU-FAIL] ${isManual ? 'MANUAL' : 'AUTO'}:`, err.message);
      if (isManual) {
        setStatus(prev => ({ ...prev, loading: false, error: err.message }));
      }
    } finally {
      isPulling.current = false;
    }
  };

  const pushToCloud = async (isManual = false) => {
    if (typeof window === "undefined") return;
    if (isPushing.current) return;

    const token = window.localStorage.getItem(AUTH_TOKEN_KEY);
    if (!token) {
      if (isManual) throw new Error("Silakan login terlebih dahulu");
      return;
    }

    isPushing.current = true;
    if (isManual) setStatus(prev => ({ ...prev, loading: true, error: null }));

    try {
      const getArray = (key: string) => {
        const raw = window.localStorage.getItem(key);
        if (!raw) return [];
        try { const p = JSON.parse(raw); return Array.isArray(p) ? p : []; } catch { return []; }
      };

      const rawProducts = getArray("jitu_products");
      const products = rawProducts.map((p) => ({
        ...p,
        stock: Number(p.stok ?? p.stock ?? 0),
        client_ref: String(p.id),
        product_name: String(p.nama_produk || p.product_name || p.name || "Produk")
      }));

      const rawTransactions = getArray("jitu_pos_transactions");
      const transactions = rawTransactions.map(t => {
        if (Array.isArray(t.items)) return t;
        return {
          ...t,
          quantity_sold: Number(t.qty || t.quantity || 1),
          total_price: Number(t.total || t.total_price || 0),
          sale_date: t.tanggal || t.sale_date || new Date().toISOString(),
        };
      });

      const settings = JSON.parse(window.localStorage.getItem("jitu_app_settings") || "{}");
      const stores = getArray("jitu_consignment_stores");
      const titipan = getArray("jitu_consignment_titipan");

      const url = getApiUrl("pos");
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          settings,
          products,
          transactions,
          stores,
          product_stores: titipan
        })
      });

      if (!res.ok) throw new Error("Gagal mengirim data (Server rejected)");

      const lastNow = new Date().toISOString();
      window.localStorage.setItem("jitu_last_sync_at", lastNow);
      setStatus({ loading: false, error: null, lastSync: lastNow });

      window.dispatchEvent(new Event("jitu-force-reload-pos"));

      return true;
    } catch (err: any) {
      console.error(`[SYNC-PS-FAIL] ${isManual ? 'MANUAL' : 'AUTO'}:`, err.message);
      if (isManual) {
        setStatus(prev => ({ ...prev, loading: false, error: err.message }));
        throw err;
      }
    } finally {
      isPushing.current = false;
    }
  };

  useEffect(() => {
    if (triggerOnMount) {
      pullAndMerge(false);
    }

    const interval = setInterval(() => {
      const token = typeof window !== "undefined" ? window.localStorage.getItem(AUTH_TOKEN_KEY) : null;
      if (token && !isPulling.current && !isPushing.current) {
        pullAndMerge(false);
      }
    }, 5000);

    return () => clearInterval(interval);
  }, [triggerOnMount]);

  return {
    status,
    forcePull: () => pullAndMerge(true),
    forcePush: () => pushToCloud(true)
  };
}

