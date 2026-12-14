import Link from "next/link";
import { repo } from "@/content/portfolio";

export const metadata = { title: "Portfolio design and career research" };
export default function PortfolioDesign() {
  return (
    <div className="section-pad">
      <div className="page-intro">
        <p className="eyebrow">01 / PORTFOLIO DESIGN</p>
        <h1>Who did what?</h1>
        <p className="intro-copy">
          I built this portfolio for a hiring manager evaluating me for a UX/UI
          Designer role. I wanted them to find one design decision, my part in
          it and the evidence behind it.
        </p>
        <div className="button-row">
          <Link className="text-link" href="/">
            Explore the portfolio ↗
          </Link>
          <a className="text-link" href={repo}>
            View code ↗
          </a>
        </div>
      </div>
      <div className="case-sections">
        <section>
          <p className="eyebrow">01</p>
          <h2>A consistent path</h2>
          <p>
            The{" "}
            <a
              className="text-link"
              href="https://jobs.lever.co/palantir/4c0fb3a1-8256-4d14-9a27-23727235752e"
            >
              Palantir Product Designer posting
            </a>{" "}
            describes using reusable components to keep interactions consistent.
            I used a shared case study template so a recruiter can compare
            projects without relearning the layout.
          </p>
        </section>
        <section>
          <p className="eyebrow">02</p>
          <h2>Making ownership visible</h2>
          <p>
            The previous template repeated its links and buried ownership in the
            project description. I moved my contribution and the demo above the
            diagram. For{" "}
            <Link className="text-link" href="/work/source-desk">
              Source Desk
            </Link>
            , that separates my citation research from the team’s
            implementation. In the{" "}
            <Link className="text-link" href="/work/portfolio-assistant">
              assistant
            </Link>
            , readers can follow a question to its source.
          </p>
        </section>
        <section>
          <p className="eyebrow">03</p>
          <h2>What I checked</h2>
          <p>
            On the previous release I checked links, keyboard navigation and the
            phone layout. AI helped revise the template and draft the new copy.
            The team record credits me with the source trace, comparison and
            citation story, so I kept those claims separate from the team’s test
            results.
          </p>
          <p>
            <a
              className="text-link"
              href={
                repo +
                "/blob/main/docs/review-4-individual.md#portfolio-and-career-research"
              }
            >
              Research, checks and review ↗
            </a>
          </p>
        </section>
      </div>
      <Link className="text-link" href="/individual-final">
        ← Both articles
      </Link>
    </div>
  );
}
