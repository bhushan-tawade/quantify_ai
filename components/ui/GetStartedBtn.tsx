'use client'
import { useRouter } from 'next/navigation'
import { IoArrowForwardCircleOutline } from "react-icons/io5"

const GetStartedBtn = () => {
    const router = useRouter()
    return (
        <button
            onClick={() => router.push("/auditForm")}
            className="bg-[#770A9A] py-4 px-4 mt-10 rounded-lg flex items-center gap-2 hover:scale-105 transition"
        >
            <p>Get Started</p>
            <IoArrowForwardCircleOutline size={24} />
        </button>
    )
}

export default GetStartedBtn