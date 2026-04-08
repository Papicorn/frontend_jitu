import Image from "next/image"

export default function Logo() {
    return (
        <div className="flex justify-center">
            <Image
                src="/assets/image/logo.png"
                alt="JITU"
                width={160}
                height={60}
                className="drop-shadow-sm"
                priority
            />
        </div>
    )
}