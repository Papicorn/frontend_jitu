import NavtopDashboard from "@/components/dashboard/NavtopDashboard";
import InputTitipToko from "@/components/produk/konsinyasi/toko/titip/InputTitipToko";

export const dynamic = "force-dynamic";

type Props = {
  searchParams?: {
    id?: string;
  };
};

export default function TitipKon({ searchParams }: Props) {
  const storeId = searchParams?.id;
  const backUrl = storeId ? `/produk/konsinyasi/toko?id=${storeId}` : "/produk/konsinyasi";

  return (
    <main className="min-h-dvh bg-[#F4F7FE]">
      <NavtopDashboard
        title="Titip Barang Baru"
        showBackButton={true}
        backUrl={backUrl}
      />
      <div className="w-full px-5 sm:px-4 mx-auto flex flex-col pt-3 pb-28 space-y-3 md:grid md:grid-cols-12 md:gap-3 md:space-y-0 md:pb-12 md:pt-3">
        <div className="col-span-12">
          <InputTitipToko storeId={storeId} />
        </div>
      </div>
    </main>
  );
}
