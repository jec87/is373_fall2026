import { Arrow } from "@/components/arrow";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { projects } from "@/content/portfolio";
import s from "@/app/portfolio.module.css";
export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return {
    title: projects.find((p) => p.slug === slug)?.title ?? "Project not found",
  };
}
export default async function Project({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = projects.find((p) => p.slug === slug);
  if (!p) notFound();
  const reset = p.slug === "portfolio-assistant";
  const next = projects.find((item) => item.slug !== p.slug)!;
  return (
    <div className={s.page}>
      <div style={{ paddingTop: 30, paddingBottom: 35 }}>
        <Link className={s.textLink} href="/work">
          ← Selected work
        </Link>
      </div>
      <header className={s.caseHero}>
        <div>
          <p className={s.micro}>
            {reset
              ? "INTERACTION DESIGN / RETRIEVAL"
              : "CONTENT DESIGN / HUMAN REVIEW"}
          </p>
          <h1>{reset ? "Reset" : "Source Desk"}</h1>
          <p>
            {reset
              ? "A study-break finder for the space between sessions."
              : "A cited draft is a starting point. An editor decides what gets published."}
          </p>
        </div>
        <div className={s.caseDetails}>
          <dl>
            <div>
              <dt>Project</dt>
              <dd>IS373 · {reset ? "Individual" : "Team"}</dd>
            </div>
            <div>
              <dt>Focus</dt>
              <dd>
                {reset
                  ? "Guided choice & retrieval"
                  : "Source trace & citation checks"}
              </dd>
            </div>
            <div>
              <dt>Year</dt>
              <dd>2026</dd>
            </div>
          </dl>
          <p>{p.contribution}</p>
          <div className={s.projectLinks}>
            <a href={p.demo} className={s.primary}>
              Try the demo <Arrow />
            </a>
            <a href={p.repository} className={s.textLink}>
              View code <Arrow />
            </a>
          </div>
        </div>
      </header>
      <div className={s.cover}>
        <Image
          src={p.image}
          alt={p.imageAlt}
          width={1200}
          height={880}
          priority
        />
      </div>
      <p className={s.caption}>
        {reset
          ? "Reset’s guided interface. Activities come from an original demo catalog."
          : "Workflow illustration showing a cited draft passing through an editor’s approval or return decision."}
      </p>
      <div className={s.article}>
        {[
          ["01", "The problem", p.problem],
          ["02", "My approach", p.process],
          ["03", "What changed", p.outcome],
          ["04", "What I learned", p.reflection],
        ].map(([n, title, copy]) => (
          <section key={n}>
            <h2>
              <span>{n}</span>
              {title}
            </h2>
            <p>{copy}</p>
          </section>
        ))}
      </div>
      <section className={s.evidence}>
        <h2>Follow the work</h2>
        <div className={s.evidenceLinks}>
          <a className={s.textLink} href={p.source}>
            Source material <Arrow />
          </a>
          <a className={s.textLink} href={p.evidence}>
            Checks &amp; results <Arrow />
          </a>
          <a className={s.textLink} href={p.record}>
            Project record <Arrow />
          </a>
        </div>
      </section>
      <div className={s.next}>
        <div>
          <p className={s.micro}>NEXT PROJECT</p>
          <h2>{reset ? "Source Desk" : "Reset"}</h2>
        </div>
        <Link href={"/work/" + next.slug} className={s.secondary}>
          Read case study →
        </Link>
      </div>
    </div>
  );
}
