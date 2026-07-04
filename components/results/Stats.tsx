interface Props {

    current: number;

    optimized: number;

    tools: number;

}

export default function Stats({

    current,

    optimized,

    tools,

}: Props) {

    return (

        <div className="grid grid-cols-3 gap-8">

            <div className="rounded-2xl border border-white/15 bg-white/10 p-8 text-center">

                <p className="text-zinc-400">

                    Current monthly spend

                </p>

                <h2 className="text-5xl mt-4 font-bold">

                    ${current}

                </h2>

            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-8 text-center">

                <p className="text-zinc-400">

                    Optimised spend

                </p>

                <h2 className="text-5xl mt-4 font-bold">

                    ${optimized}

                </h2>

            </div>

            <div className="rounded-2xl border border-white/15 bg-white/10 p-8 text-center">

                <p className="text-zinc-400">

                    Tools reviewed

                </p>

                <h2 className="text-5xl mt-4 font-bold">

                    {tools}

                </h2>

            </div>

        </div>

    )

}