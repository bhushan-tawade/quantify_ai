interface Props {

    tool: string;

    recommendation: string;

    savings: number;

}

export default function ToolBreakdownCard({

    tool,

    recommendation,

    savings,

}: Props) {

    return (

        <div className="border rounded-xl p-5">

            <h2 className="font-bold">

                {tool}

            </h2>

            <p className="mt-2 text-zinc-400">

                {recommendation}

            </p>

            <div className="mt-4">

                Save

                ${savings}/month

            </div>

        </div>

    );

}