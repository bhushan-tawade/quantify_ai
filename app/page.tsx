
import { OrbitingCirclesDemo } from "@/components/ui/orbiting-circles-demo"


import GetStartedBtn from "@/components/ui/GetStartedBtn";
import ShinyText from "@/components/ui/ShinyText";



const page = () => {

  return (
    <div className='text-white text flex p-10 gap-26  h-[90vh]'>
      <div className="lg:w-1/2 w-full flex flex-col  justify-center gap-4">
        <div className="sm:text-8xl text-6xl font-semibold ">

          <ShinyText
            text="Quantify Ai"
            speed={2}
            delay={0}
            color="#949393"
            shineColor="#ffffff"
            spread={120}
            direction="left"
            yoyo={true}
            pauseOnHover={true}
            disabled={false}
          />
        </div>

        <p className="text-xl mt-5 text-gray-300">Quantify AI helps businesses compare vendor pricing, analyze market trends, and make faster procurement decisions with transparent, real-time pricing intelligence.</p>

        <div>
          <GetStartedBtn />
        </div>

      </div>
      <div className="hidden lg:block w-1/2 bg-white/5 border-b border-white/10 backdrop-blur-[6.7px] shadow-[0_4px_30px_rgba(0,0,0,0.1)] rounded-4xl">
        <div className="relative h-[580px] w-full">
          <OrbitingCirclesDemo />
          <div className="flex flex-col items-center text-xl">
            <p><span className="text-[#ce3bff]">Stop Overspending</span> on AI Tools</p>
            <p>Quantify AI audits your AI stack and <span className="text-[#ce3bff]"> finds hidden savings </span></p>
          </div>
        </div>
      </div>

    </div>
  )
}

export default page