import Link from "next/link";
import { repo } from "@/content/portfolio";

export const metadata = { title: "Portfolio and RAG | IS373" };
export default function IndividualFinal() {
  return (
    <div className="section-pad">
      <div className="page-intro">
        <p className="eyebrow">JIYEON CHOI / IS373</p>
        <h1>Designing for verification</h1>
        <p className="intro-copy">
          A hiring manager needs evidence of my work. A reader needs evidence
          behind an answer. These two projects explore how to make both easier
          to find.
        </p>
      </div>
      <div className="case-sections">
        <section>
          <p className="eyebrow">01 / UX/UI DESIGN</p>
          <h2>
            <Link href="/portfolio-design">
              Portfolio and career research ↗
            </Link>
          </h2>
          <p>How I made my role visible across individual and team work.</p>
          <p>
            <Link className="text-link" href="/">
              Visit portfolio
            </Link>
          </p>
          <p>
            <a className="text-link" href={repo}>
              Portfolio code
            </a>
          </p>
        </section>
        <section>
          <p className="eyebrow">02 / AI APPLICATION</p>
          <h2>
            <Link href="/work/portfolio-assistant">
              RAG app and technical research ↗
            </Link>
          </h2>
          <p>
            A study-break finder with guided choices, filtered retrieval and
            source-linked results.
          </p>
          <p>
            <Link className="text-link" href="/reset">
              Find a study break
            </Link>
          </p>
          <p>
            <a className="text-link" href={repo + "/tree/main/rag"}>
              RAG code
            </a>
          </p>
        </section>
      </div>
      <div className="callout">
        <p>
          <Link className="text-link" href="/work/source-desk">
            Team case study · Source Desk ↗
          </Link>
        </p>
        <p>
          <a
            className="text-link"
            href={repo + "/blob/main/docs/review-4-individual.md"}
          >
            Individual review record ↗
          </a>
        </p>
      </div>
    </div>
  );
}
