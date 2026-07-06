import NavtopDashboard from "@/components/dashboard/NavtopDashboard";
import NavBot from "@/components/partials/NavBot";
import LaporanKasir from "@/components/laporan/LaporanKasir";

export default function LaporanKonsinyasiPage() {
  return (
    <main className="min-h-dvh bg-[#F4F7FE]">
      <NavtopDashboard title="Laporan Penitipan" showBackButton backUrl="/laporan" />
      <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-4 space-y-6 md:grid md:grid-cols-12 md:gap-6 md:space-y-0 pb-26 md:pb-2 md:pt-6">
        <div className="col-span-12">
          <LaporanKasir mode="konsinyasi" />
        </div>
      </div>
      <NavBot />
    </main>
  );
}
