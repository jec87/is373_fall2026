import Link from "next/link";
import activities from "@/content/reset-activities.json";
export const metadata = { title: "Reset activity sources" };
export default function Sources() {
  return (
    <div className="section-pad">
      <Link href="/reset">← Back to Reset</Link>
      <div className="page-intro">
        <h1>Small breaks, open sources.</h1>
        <p>
          These 30 suggestions were created for this demo with AI assistance.
          Durations are planning estimates. Each is free if you already have the
          listed supplies. They are not local event listings or claims about
          health benefits.
        </p>
      </div>
      {activities.map((a) => (
        <section
          key={a.id}
          id={a.id}
          className="callout"
          style={{ scrollMarginTop: 100 }}
        >
          <p className="eyebrow">{a.id} / ORIGINAL DEMO RECORD</p>
          <h2>{a.title}</h2>
          <p>{a.steps}</p>
          <p>
            {a.minutes} minutes · {a.energy} energy · {a.place}
          </p>
          <p>Supplies · {a.supplies}</p>
          <p>Moods · {a.moods.join(", ")}</p>
        </section>
      ))}
    </div>
  );
}
