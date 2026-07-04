interface Props {
    monthly: number;
    yearly: number;
}

export default function SavingsCard({
    monthly,
    yearly,
}: Props) {

    return (

        <div className="rounded-xl border border-zinc-700 bg-zinc-900 p-6">

            <p className="text-zinc-400">
                Potential Savings
            </p>

            <h1 className="text-5xl font-bold mt-2">

                ${monthly}

                <span className="text-xl">
                    /mo
                </span>

            </h1>

            <p className="text-green-400 mt-3">

                ${yearly}/year

            </p>

        </div>

    );

}