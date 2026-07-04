interface Props {
    monthly: number;
    yearly: number;

    tools: number;

    teamSize: number;

    useCase: string;
}

export default function Overview({
    monthly,
    yearly,
    tools,
    teamSize,
    useCase,
}: Props) {
    return (
        <section className="rounded-3xl border border-white/15 bg-white/10 p-16 text-center">

            <p className="text-zinc-400 text-lg">

                Your total potential savings

            </p>

            <h1 className="text-7xl font-bold text-green-400 mt-5">

                ${monthly}

                <span className="text-3xl">

                    /mo

                </span>

            </h1>

            <p className="mt-4 text-2xl">

                ${yearly.toLocaleString()} saved per year

            </p>

            <p className="mt-6 text-zinc-400">

                Based on {tools} tools • {teamSize} seats • {useCase}

            </p>

        </section>
    );
}