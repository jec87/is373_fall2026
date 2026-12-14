import { Arrow } from "@/components/arrow";
import Link from "next/link";
import s from "../portfolio.module.css";
export const metadata = { title: "About" };
export default function About() {
  return (
    <div className={s.page}>
      <header className={s.pageIntro}>
        <p className={s.micro}>ABOUT / JIYEON CHOI</p>
        <h1>
          Curiosity is where
          <br />I start.
        </h1>
      </header>
      <div className={s.bio}>
        <div>
          <p>
            I’m an NJIT student pursuing a career in UX/UI design. I’m
            interested in how a small interface decision can make someone’s next
            step easier.
          </p>
          <p>
            In Reset, that means helping a student choose a break that fits
            their time and energy. In Source Desk, it means helping an editor
            trace a claim before publishing it.
          </p>
          <p>
            I use AI to help build and explore ideas, then check the work
            against sources, tests, and feedback.
          </p>
          <Link className={s.textLink} style={{ marginTop: 18 }} href="/work">
            Explore my projects →
          </Link>
        </div>
        <aside className={s.bioCard}>
          <h2>What I’m exploring</h2>
          <ul>
            <li>Interaction design and clear user flows</li>
            <li>Source transparency in AI interfaces</li>
            <li>Usability testing and accessible controls</li>
            <li>Turning research into a working prototype</li>
          </ul>
        </aside>
      </div>
      <section id="resume" className={s.resume}>
        <div>
          <p className={s.micro}>EDUCATION &amp; EXPERIENCE</p>
          <h2 style={{ marginTop: 18 }}>My résumé</h2>
          <a className={s.primary} href="/resume.docx" download>
            Download résumé <Arrow />
          </a>
        </div>
        <div>
          <p>
            My résumé includes my NJIT education and experience in
            customer-facing roles.
          </p>
          <p>
            <a
              className={s.textLink}
              href="https://www.linkedin.com/in/jiyeon-choi-19298b31b/"
            >
              Find me on LinkedIn <Arrow />
            </a>
          </p>
          <Link className={s.textLink} href="/portfolio-design">
            Read the portfolio design article →
          </Link>
        </div>
      </section>
      <div className={s.contact}>
        <h2>Let’s connect.</h2>
        <a className={s.primary} href="mailto:jec87@njit.edu">
          jec87@njit.edu <Arrow />
        </a>
      </div>
    </div>
  );
}
