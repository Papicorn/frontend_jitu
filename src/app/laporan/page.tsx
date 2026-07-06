import NavtopDashboard from "@/components/dashboard/NavtopDashboard";
import NavBot from "@/components/partials/NavBot";
import LaporanHome from "@/components/laporan/LaporanHome";

export default function LaporanPage() {
  return (
    <main className="min-h-dvh bg-[#F4F7FE]">
      <NavtopDashboard title="Laporan" showBackButton={false} backUrl="/dashboard" />
      <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-2 space-y-6 md:grid md:grid-cols-12 md:gap-6 md:space-y-0 md:pb-16">
        <div className="col-span-12">
          <LaporanHome />
        </div>
      </div>
      <NavBot />
    </main>
  );
}
