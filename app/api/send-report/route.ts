import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import AuditReportEmail from "@/emails/AuditReportEmail";
import { render } from "@react-email/render";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: NextRequest) {
    try {
        const { email, audit } = await req.json();

        if (!email) {
            return NextResponse.json(
                { error: "Email is required." },
                { status: 400 }
            );
        }

        const html = await render(
            AuditReportEmail({
                monthly: audit.overview.totalSavingsPerMonth,
                yearly: audit.overview.totalSavingsPerYear,
                summary: audit.summary,
            })
        );

        const { error } = await resend.emails.send({
            from: "AI Audit <onboarding@resend.dev>", // change later
            to: email,
            subject: "Your AI Spend Audit Report",
            html,
        });

        if (error) {
            console.error(error);

            return NextResponse.json(
                { error: error.message },
                { status: 500 }
            );
        }

        return NextResponse.json({
            success: true,
        });
    } catch (err) {
        console.error(err);

        return NextResponse.json(
            {
                error: "Failed to send email.",
            },
            {
                status: 500,
            }
        );
    }
}