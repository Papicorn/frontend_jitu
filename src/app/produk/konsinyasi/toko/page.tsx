"use client";

import { useSearchParams } from "next/navigation";
import { use } from "react";
import NavtopDashboard from "@/components/dashboard/NavtopDashboard";
import DetailTokoKon from "@/components/produk/konsinyasi/toko/DetailTokoKon";

function DetailKonContent() {
  const searchParams = useSearchParams();
  const storeId = searchParams?.get("id") || "";

  return (
    <main className="min-h-dvh bg-[#F4F7FE]">
      <NavtopDashboard title="Detail Toko" showBackButton={true} backUrl="/produk/konsinyasi" />
      <div className="w-full max-w-[430px] px-5 sm:px-4 mx-auto flex-col pt-4 pb-34 space-y-4">
        <DetailTokoKon storeId={storeId} />
      </div>
    </main>
  );
}

export default function DetailKon() {
  return <DetailKonContent />;
}
