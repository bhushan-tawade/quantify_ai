import Image from "next/image"
import Link from "next/link"


const Navbar = () => {
    return (

        <nav className="p-5 flex justify-between items-center text-white bg-white/5 border-b border-white/10 backdrop-blur-[6.7px] shadow-[0_4px_30px_rgba(0,0,0,0.1)]">
            <Link href='/' className="logo flex gap-4">
                <Image src="/icons/logo.png" alt="logo" width={26} height={24} />

                <h1 className="text-lg">Quantify AI</h1>
            </Link>

            <ul className="flex gap-10 mr-10">
                <Link href="/">Home</Link>
                <Link href="/auditForm">Audit</Link>
            </ul>
        </nav>
    )
}

export default Navbar