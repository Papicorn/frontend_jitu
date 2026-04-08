import Logo from "@/components/auth/login/Logo"
import InputLogin from "@/components/auth/login/InputLogin"
import Image from "next/image"

export default function Login() {
  return (
    <main className="min-h-screen bg-[#FBCA24] flex flex-col">
      
      {/* Header Zone — dengan ilustrasi JITU */}
      <div className="h-[40vh] w-full relative flex flex-col items-center justify-between pt-8 pb-0 px-6 overflow-hidden">

        {/* Logo di atas */}
        <div className="relative z-10">
          <Logo />
        </div>

        {/* Ilustrasi 3D JITU — menyentuh ujung bawah header */}
        <div className="relative z-1 w-full flex justify-center">
          <Image
            src="/assets/image/ilus.png"
            alt="JITU Illustration"
            width={480}
            height={180}
            className="object-contain animate-[float_4s_ease-in-out_infinite]"
            priority
          />
        </div>
      </div>

      {/* Rising White Sheet */}
      <div className="flex-1 flex z-2 flex-col -mt-4">
        <InputLogin />
      </div>

    </main>
  )
}
