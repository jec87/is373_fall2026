import { Arrow } from "@/components/arrow";
import Link from "next/link";
import { repo } from "@/content/portfolio";
import s from "../portfolio.module.css";
export const metadata = { title: "Individual project articles" };
export default function IndividualFinal() {
  return (
    <div className={s.page}>
      <header className={s.pageIntro}>
        <p className={s.micro}>IS373 / INDIVIDUAL FINAL</p>
        <h1>
          The work and
          <br />
          the thinking behind it.
        </h1>
        <p>
          Two individual articles covering my portfolio design and the Reset RAG
          app.
        </p>
      </header>
      <div className={s.projects}>
        <section className={s.evidence}>
          <p className={s.micro}>01 / PORTFOLIO &amp; CAREER RESEARCH</p>
          <h2 style={{ fontSize: 34, marginTop: 18 }}>
            Designing a clearer portfolio.
          </h2>
          <p>
            My target reader, employer research and the decisions behind this
            website.
          </p>
          <div className={s.projectLinks}>
            <Link href="/portfolio-design" className={s.primary}>
              Read the article →
            </Link>
            <Link href="/" className={s.textLink}>
              Visit portfolio <Arrow />
            </Link>
          </div>
        </section>
        <section className={s.evidence}>
          <p className={s.micro}>02 / RAG &amp; TECHNICAL RESEARCH</p>
          <h2 style={{ fontSize: 34, marginTop: 18 }}>
            Reset · Study Break Finder
          </h2>
          <p>
            A guided recommendation flow with filtered retrieval and
            source-linked receipts.
          </p>
          <div className={s.projectLinks}>
            <Link href="/work/portfolio-assistant" className={s.primary}>
              Read the article →
            </Link>
            <Link href="/reset" className={s.textLink}>
              Try Reset <Arrow />
            </Link>
          </div>
        </section>
      </div>
      <section className={s.evidence}>
        <h2>Supporting work</h2>
        <div className={s.evidenceLinks}>
          <Link className={s.textLink} href="/work/source-desk">
            Source Desk · Team case study <Arrow />
          </Link>
          <a className={s.textLink} href={repo}>
            Repository <Arrow />
          </a>
          <a
            className={s.textLink}
            href={repo + "/blob/main/docs/review-4-individual.md"}
          >
            Individual review record <Arrow />
          </a>
          <a
            className={s.textLink}
            href={repo + "/blob/main/docs/reset-release.md"}
          >
            Reset evaluation <Arrow />
          </a>
        </div>
      </section>
      <div className={s.contact}>
        <h2>Explore the result.</h2>
        <Link className={s.primary} href="/work">
          View selected work <Arrow />
        </Link>
      </div>
    </div>
  );
}
