"use client";

import { useEffect, useState } from "react";
import { AuditResult } from "@/models/AuditResult";

import Overview from "@/components/results/Overview";
import Stats from "@/components/results/Stats";
import ToolCard from "@/components/results/ToolCard";
import Summary from "@/components/results/Summary";
import EmailSection from "@/components/results/EmailSection";

export default function ResultsPage() {
    const [audit, setAudit] = useState<AuditResult | null>(null);

    useEffect(() => {
        const stored = sessionStorage.getItem("audit-result");

        if (!stored) return;

        setAudit(JSON.parse(stored));
    }, []);

    if (!audit) {
        return (
            <div className="text-center mt-20 text-white">
                No audit found.
            </div>
        );
    }

    return (
        <div className="space-y-10 text-white">

            <Overview
                monthly={audit.overview.totalSavingsPerMonth}
                yearly={audit.overview.totalSavingsPerYear}
                tools={audit.overview.toolsReviewed}
                teamSize={audit.overview.teamSize}
                useCase={audit.overview.primaryUseCase}
            />

            <Stats
                current={audit.overview.currentMonthlySpend}
                optimized={audit.overview.optimizedMonthlySpend}
                tools={audit.overview.toolsReviewed}
            />

            <section>

                <h2 className="text-3xl font-bold mb-8">

                    Tool Breakdown

                </h2>

                <div className="space-y-8">

                    {audit.tools.map((tool) => (

                        <ToolCard

                            key={tool.tool}

                            tool={tool}

                        />

                    ))}

                </div>

            </section>

            <Summary

                summary={audit.summary}

            />

            <EmailSection audit={audit} />

        </div>
    );
}