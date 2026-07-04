import { AuditResult } from "@/models/AuditResult";

type Tool = AuditResult["tools"][0];

interface Props {

    tool: Tool;

}

export default function ToolCard({

    tool,

}: Props) {

    return (

        <div className="rounded-3xl border border-white/15 bg-white/10 p-8">

            <div className="flex justify-between">

                <div>

                    <h2 className="text-3xl font-bold">

                        {tool.tool}

                    </h2>

                </div>

                <div>

                    <span className={`px-4 py-2 rounded-full text-sm

${tool.recommendationType === "save"

                            ? "bg-green-300 text-green-900"

                            : "bg-yellow-200 text-yellow-900"

                        }

`}>

                        {tool.recommendationType === "save"

                            ? `Save $${tool.estimatedSavings}/mo`

                            : "Review Usage"

                        }

                    </span>

                </div>

            </div>

            <div className="grid grid-cols-3 mt-10">

                <div>

                    <p className="text-zinc-400">

                        Current Spend

                    </p>

                    <h3>

                        ${tool.currentSpend}/mo

                    </h3>

                </div>

                <div>

                    <p className="text-zinc-400">

                        Seats

                    </p>

                    <h3>

                        {tool.seats}

                    </h3>

                </div>

                <div>

                    <p className="text-zinc-400">

                        Plan

                    </p>

                    <h3>

                        {tool.currentPlan}

                    </h3>

                </div>

            </div>

            <div className="mt-8 rounded-xl border border-white/15 bg-white/10 p-6 ">

                {tool.recommendation}

            </div>

        </div>

    )

}