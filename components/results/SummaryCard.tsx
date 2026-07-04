interface Props {

    summary: string;

}

export default function SummaryCard({

    summary,

}: Props) {

    return (

        <div className="rounded-xl border p-6">

            <h2>

                AI Summary

            </h2>

            <p className="mt-4">

                {summary}

            </p>

        </div>

    );

}