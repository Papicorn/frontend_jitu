import NavtopDashboard from "@/components/dashboard/NavtopDashboard"
import Welcomer from "@/components/dashboard/Welcomer"
import BusinessAlerts from "@/components/dashboard/BusinessAlerts"
import NavigationDashboard from "@/components/dashboard/NavigationDashboard"
import GrafikPenjualanDashboard from "@/components/dashboard/GrafikPenjualan"
import RecentTransaction from "@/components/dashboard/RecentTransction"
import TopProducts from "@/components/dashboard/TopProducts"
import ConsigneeProduct from "@/components/dashboard/ConsigneeProduct"
import NavBot from "@/components/partials/NavBot"

import OnboardingTutorial from "@/components/dashboard/OnboardingTutorial"

export default function Dashboard() {
  return (
    <main className="min-h-dvh bg-[#F4F7FE]">
      <NavtopDashboard title="Beranda" />
      
      <div className="w-full max-w-[430px] px-5 sm:px-4 mx-auto flex flex-col pt-4 pb-34 space-y-6 md:grid md:grid-cols-12 md:gap-6 md:space-y-0 md:pb-16 md:pt-6">
        <div className="col-span-12">
          <Welcomer />
        </div>
        
        <div className="col-span-12">
          <BusinessAlerts />
        </div>
        
        <div className="col-span-12">
          <NavigationDashboard />
        </div>
        
        {/* GrafikPenjualanDashboard */}
        <div className="col-span-12 md:col-span-8 md:col-start-1 md:row-start-4">
          <GrafikPenjualanDashboard />
        </div>
        
        {/* RecentTransaction */}
        <div className="col-span-12 md:col-span-4 md:col-start-9 md:row-start-4">
          <RecentTransaction />
        </div>
        
        {/* TopProducts */}
        <div className="col-span-12 md:col-span-4 md:col-start-9 md:row-start-5">
          <TopProducts />
        </div>
        
        {/* ConsigneeProduct */}
        <div className="col-span-12 md:col-span-8 md:col-start-1 md:row-start-5">
          <ConsigneeProduct />
        </div>
      </div>
      
      <NavBot />
      <OnboardingTutorial />
    </main>
  )
}
