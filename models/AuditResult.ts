export interface AuditResult {

    overview: {

        currentMonthlySpend:number;

        optimizedMonthlySpend:number;

        totalSavingsPerMonth:number;

        totalSavingsPerYear:number;

        toolsReviewed:number;

        teamSize:number;

        primaryUseCase:string;

    };

    tools:{

        tool:string;

        currentPlan:string;

        currentSpend:number;

        seats:number;

        recommendation:string;

        estimatedSavings:number;

        recommendationType:"save" | "review";

    }[];

    summary:string;

}