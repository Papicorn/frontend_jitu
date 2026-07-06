import NavtopDashboard from "@/components/dashboard/NavtopDashboard"
import InputTokoKonTambah from "@/components/produk/konsinyasi/tambah/InputTokoKonTambah"

export default function TambahKon() {
    return (
        <main className="min-h-dvh bg-[#F4F7FE]">
            <NavtopDashboard title="Tambah Toko" showBackButton={true} backUrl="/produk/konsinyasi" />
            <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-3 pb-28 space-y-3 md:grid md:grid-cols-12 md:gap-3 md:space-y-0 md:pb-12 md:pt-3">
                <div className="col-span-12">
                    <InputTokoKonTambah />
                </div>
            </div>
        </main>
    )
}
