import NavtopDashboard from "@/components/dashboard/NavtopDashboard"
import NavBot from "@/components/partials/NavBot"
import NavigationProdukKon from "@/components/produk/konsinyasi/Navigation"
import SearchFilterProdukKon from "@/components/produk/konsinyasi/SearchFilter"
import ProdukTokoKon from "@/components/produk/konsinyasi/ProdukTokoKon"

export default function TransaksiKonsinyasi() {
    return (
        <main className="min-h-dvh bg-[#F4F7FE]">
            <NavtopDashboard title="Produk" showBackButton = {true} backUrl = "/dashboard" />
            <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-3 pb-28 space-y-3 md:grid md:grid-cols-12 md:gap-3 md:space-y-0 md:pb-12 md:pt-3">
                <div className="col-span-12">
                    <NavigationProdukKon />
                </div>
                <div className="col-span-12">
                    <SearchFilterProdukKon />
                </div>
                <div className="col-span-12">
                    <ProdukTokoKon />
                </div>
            </div>
            <NavBot />
        </main>
    )
}
