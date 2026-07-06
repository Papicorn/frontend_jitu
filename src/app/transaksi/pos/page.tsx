import NavtopDashboard from "@/components/dashboard/NavtopDashboard";
import NavBot from "@/components/partials/NavBot";
import NavigationKonsinyasiKon from "@/components/transaksi/pos/Navigation";
import ProdukTransaksiPOS from "@/components/transaksi/pos/ProdukTransaksiPOS";
import SearchFilterKonPos from "@/components/transaksi/pos/SearchFilterKonPos";

export default function TransaksiPOS() {
    return (
        <main className="min-h-dvh bg-[#F4F7FE]">
            <NavtopDashboard title="Transaksi" showBackButton = {false} backUrl = "/dashboard" />
            <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-3 pb-28 space-y-3 md:grid md:grid-cols-12 md:gap-3 md:space-y-0 md:pb-12 md:pt-3">
                {/* <NavigationKonsinyasiKon /> */}
                <div className="col-span-12">
                    <SearchFilterKonPos />
                </div>
                <div className="col-span-12">
                    <ProdukTransaksiPOS />
                </div>
            </div>
            <NavBot />
        </main>
    )
}
