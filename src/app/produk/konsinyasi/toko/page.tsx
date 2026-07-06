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
      <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-3 pb-28 space-y-3 md:grid md:grid-cols-12 md:gap-3 md:space-y-0 md:pb-12 md:pt-3">
        <div className="col-span-12">
          <DetailTokoKon storeId={storeId} />
        </div>
      </div>
    </main>
  );
}

export default function DetailKon() {
  return <DetailKonContent />;
}
