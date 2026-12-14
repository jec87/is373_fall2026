import { Arrow } from "@/components/arrow";
import Link from "next/link";
import { repo } from "@/content/portfolio";
import s from "../portfolio.module.css";
export const metadata = { title: "Portfolio design" };
export default function PortfolioDesign() {
  return (
    <div className={s.page}>
      <header className={s.pageIntro}>
        <p className={s.micro}>PORTFOLIO / CAREER RESEARCH</p>
        <h1>
          A clearer path
          <br />
          to the work.
        </h1>
        <p>
          A portfolio for a hiring manager evaluating me for a UX/UI Designer
          role.
        </p>
        <div className={s.projectLinks}>
          <Link href="/" className={s.primary}>
            Explore the portfolio <Arrow />
          </Link>
          <a href={repo} className={s.textLink}>
            View code <Arrow />
          </a>
        </div>
      </header>
      <div className={s.article}>
        <section>
          <h2>
            <span>01 / THE READER</span>What should they find?
          </h2>
          <p>
            My career research emphasizes interaction design, prototypes and
            usability. I want a recruiter to find a project, see my contribution
            and try the result.{" "}
            <a
              className={s.textLink}
              href={repo + "/blob/main/docs/review-1-individual.md"}
            >
              Career research record <Arrow />
            </a>
          </p>
        </section>
        <section>
          <h2>
            <span>02 / THE DECISION</span>Two projects. One path.
          </h2>
          <p>
            I used a shared card layout with a case study and demo link for each
            project. Reset shows a guided choice flow. Source Desk shows my
            source-tracing and citation work in a team. Each case study names my
            role before describing the implementation.
          </p>
        </section>
        <section>
          <h2>
            <span>03 / THE CHANGE</span>Less searching.
          </h2>
          <p>
            I removed the placeholder portrait, repeated introductions and
            tutorial links from the main navigation. Work, About, Résumé and
            Contact are now the primary paths. The old AI Assistant link opens
            Reset. Required research and evaluation records remain available
            from the footer and case studies.
          </p>
        </section>
        <section>
          <h2>
            <span>04 / CAREER EVIDENCE</span>A consistent experience.
          </h2>
          <p>
            The{" "}
            <a
              className={s.textLink}
              href="https://jobs.lever.co/palantir/4c0fb3a1-8256-4d14-9a27-23727235752e"
            >
              Palantir Product Designer posting <Arrow />
            </a>{" "}
            describes reusable components for consistency. I applied that
            principle to project links and case studies, so the reader can
            compare the work using the same structure.
          </p>
        </section>
        <section>
          <h2>
            <span>05 / HELP &amp; CHECKS</span>Reviewing the result.
          </h2>
          <p>
            AI assisted with copy, implementation and automated checks. The
            redesign uses real product previews, clear ownership,
            keyboard-accessible links and a phone layout. Classmate feedback and
            a repeat task must be recorded separately from automated checks.{" "}
            <a
              className={s.textLink}
              href={repo + "/blob/main/docs/portfolio-refresh.md"}
            >
              Redesign checks <Arrow />
            </a>
          </p>
        </section>
      </div>
      <div className={s.next}>
        <Link href="/individual-final" className={s.textLink}>
          ← Both individual articles
        </Link>
        <Link href="/work/portfolio-assistant" className={s.secondary}>
          Read about Reset →
        </Link>
      </div>
    </div>
  );
}
