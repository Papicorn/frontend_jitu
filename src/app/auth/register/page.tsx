import InputRegister from "@/components/auth/register/InputRegister"
import Logo from "@/components/auth/login/Logo"
import Image from "next/image"

export default function Register() {
  return (
    <main className="h-screen overflow-hidden bg-[#FBCA24] flex flex-col md:flex-row">
      
      {/* Left side (Desktop) / Top side (Mobile) */}
      <div className="h-[40vh] md:h-screen w-full md:w-[45%] lg:w-[50%] shrink-0 relative flex flex-col items-center justify-between md:justify-center pt-8 pb-0 px-6 overflow-hidden md:p-12">
        
        {/* Logo */}
        <div className="relative z-10 md:mb-8">
          <Logo />
        </div>

        {/* Ilustrasi JITU */}
        <div className="relative z-1 w-full flex justify-center max-w-[280px] md:max-w-md">
          <Image
            src="/assets/image/ilus.png"
            alt="JITU Illustration"
            width={480}
            height={180}
            className="object-contain animate-[float_4s_ease-in-out_infinite]"
            priority
          />
        </div>

        {/* Slogan Desktop */}
        <div className="hidden md:block text-center mt-8 z-10 max-w-sm">
          <h2 className="text-xl font-extrabold text-zinc-950 tracking-tight">Pencatatan &amp; Analisis Bisnis</h2>
          <p className="text-sm font-semibold text-zinc-800/80 mt-1.5">Kelola transaksi, persediaan toko, dan laporan kasir dalam satu aplikasi praktis</p>
        </div>
      </div>

      {/* Right side (Desktop) / Bottom side (Mobile) */}
      <div className="flex-1 flex z-2 flex-col -mt-4 md:mt-0 md:bg-white md:justify-center overflow-hidden h-0 min-h-0 md:h-full">
        <InputRegister />
      </div>

    </main>
  )
}


