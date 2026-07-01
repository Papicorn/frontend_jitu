import NavtopDashboard from "@/components/dashboard/NavtopDashboard"
import NavBot from "@/components/partials/NavBot"
import NavigationProdukKon from "@/components/produk/konsinyasi/Navigation"
import SearchFilterProdukKon from "@/components/produk/konsinyasi/SearchFilter"
import ProdukTokoKon from "@/components/produk/konsinyasi/ProdukTokoKon"

export default function TransaksiKonsinyasi() {
    return (
        <main className="min-h-dvh bg-[#F4F7FE]">
            <NavtopDashboard title="Produk" showBackButton = {true} backUrl = "/dashboard" />
            <div className="w-full max-w-[430px] sm:max-w-[720px] lg:max-w-none lg:px-8 mx-auto flex flex-col pt-4 pb-34 space-y-4">
                <NavigationProdukKon />
                <SearchFilterProdukKon />
                <ProdukTokoKon />
            </div>
            <NavBot />
        </main>
    )
}
