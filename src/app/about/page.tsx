import { portfolio } from "@/content/portfolio";
import { PageIntro } from "@/components/page-intro";
import Link from "next/link";
export const metadata = { title: "About" };
export default function About() {
  return (
    <div className="section-pad">
      <PageIntro
        number="PORTFOLIO / ABOUT"
        title={`Hello. I’m ${portfolio.name}.`}
      >
        <p>{portfolio.role}</p>
      </PageIntro>
      <div className="about-grid">
        <div className="about-monogram" aria-hidden="true">
          YOU<span>IN THE MAKING ↗</span>
        </div>
        <div>
          <h2>
            A point of view,
            <br />
            always in progress.
          </h2>
          <p className="lead-small">{portfolio.intro}</p>
          <h3>My career direction</h3>
          <p>
            My goal is to become a UX/UI designer. I am interested in user
            research, interface design, accessibility, and creating digital
            experiences that are easy to use.
          </p>
          <h3>Career research and design decisions</h3>
          <p>
            My Review 1 research on the CaseGuard UI/UX Designer position
            emphasized wireframes, prototypes, user research, testing, and a
            strong online portfolio.
          </p>
          <p>
            This influenced my decision to use clear navigation, a project
            gallery, and individual case studies that explain my design process
            instead of only showing final visuals.
          </p>
          <p>
            <a
              className="text-link"
              href="https://job-boards.greenhouse.io/caseguard/jobs/5362528008"
            >
              Employer posting from Review 1
            </a>
          </p>
          <h3>Let’s connect</h3>
          {portfolio.email ? (
            <a className="text-link" href={`mailto:${portfolio.email}`}>
              {portfolio.email} ↗
            </a>
          ) : (
            <p>
              Add your email in <code>src/content/portfolio.ts</code> to enable
              your contact link.
            </p>
          )}
          <p>
            <Link className="text-link" href="/work">
              Explore my work ↗
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
