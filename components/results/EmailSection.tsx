"use client";

import { useState } from "react";

import { AuditResult } from "@/models/AuditResult";

interface Props {
    audit: AuditResult;
}

export default function EmailSection({ audit }: Props) {

    const [email, setEmail] = useState("");
    const [loading, setLoading] = useState(false);

    const sendReport = async () => {
        if (!email) return;

        setLoading(true);

        try {
            const response = await fetch("/api/send-report", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    email,
                    audit,
                }),
            });

            const text = await response.text();

            console.log(text);

            const data = text ? JSON.parse(text) : {};

            if (!response.ok) {
                throw new Error(data.error || "Failed to send email");
            }

            alert("Report sent successfully!");
        } catch (err) {
            console.error(err);
            alert("Failed to send report.");
        } finally {
            setLoading(false);
        }
    };

    return (

        <section className="rounded-3xl border border-white/15 bg-white/10 p-12 text-center">

            <h2 className="text-4xl">

                Get this report in your inbox

            </h2>

            <p className="text-zinc-400 mt-3">

                Receive this audit via email.

            </p>

            <div className="flex mt-8 gap-4">

                <input

                    value={email}

                    onChange={(e) => setEmail(e.target.value)}

                    placeholder="you@example.com"

                    className="flex-1 rounded-xl bg-transparent border border-white/10 px-5 py-4"

                />

                <button
                    onClick={sendReport}
                    disabled={loading}
                    className="bg-purple-700 px-8 rounded-xl"
                >
                    {loading ? "Sending..." : "Send Report"}
                </button>

            </div>

        </section>

    )

}