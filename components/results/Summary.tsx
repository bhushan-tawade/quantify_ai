interface Props {

    summary: string;

}

export default function Summary({

    summary,

}: Props) {

    return (

        <section className="rounded-3xl border border-white/15 bg-white/10 p-10">

            <h2 className="text-3xl font-semibold">

                AI-generated Summary

            </h2>

            <p className="mt-6 leading-8">

                {summary}

            </p>

        </section>

    )

}