import NavtopDashboard from "@/components/dashboard/NavtopDashboard"
import NavBot from "@/components/partials/NavBot"
import NavigationProdukPOS from "@/components/produk/pos/Navigation"
import ProdukProdukPOS from "@/components/produk/pos/ProdukProdukPOS"
import SearchFilterProdukPOS from "@/components/produk/pos/SearchFilter"

export default function TransaksiPOS() {
    return (
        <main className="min-h-dvh bg-[#F4F7FE]">
            <NavtopDashboard title="Produk" showBackButton={false} backUrl="/dashboard" />
            <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-3 pb-28 space-y-3 md:grid md:grid-cols-12 md:gap-3 md:space-y-0 md:pb-12 md:pt-3">
                <div className="col-span-12">
                    <NavigationProdukPOS />
                </div>
                <div className="col-span-12">
                    <SearchFilterProdukPOS />
                </div>
                <div className="col-span-12">
                    <ProdukProdukPOS />
                </div>
            </div>
            <NavBot />
        </main>
    )
}
