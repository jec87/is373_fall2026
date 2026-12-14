import { Arrow } from "@/components/arrow";
import Link from "next/link";
import { ProjectGrid } from "@/components/project-grid";
import s from "./portfolio.module.css";
export default function Home() {
  return (
    <div className={s.page}>
      <section className={s.hero}>
        <div className={s.heroTop}>
          <p className={s.micro}>JIYEON CHOI / UX · UI DESIGN</p>
          <span className={s.availability}>
            <i aria-hidden="true" />
            NJIT student · New Jersey
          </span>
        </div>
        <h1>
          Thoughtful interfaces.
          <br />
          <em>Room for the human.</em>
        </h1>
        <div className={s.heroBottom}>
          <p>
            I design digital experiences that help people make a choice, see the
            evidence, and know what comes next.
          </p>
          <div className={s.heroActions}>
            <a className={s.primary} href="#selected-work">
              Explore my work <span aria-hidden="true">↓</span>
            </a>
            <a className={s.textLink} href="/resume.docx" download>
              Download résumé <Arrow />
            </a>
          </div>
        </div>
      </section>
      <section
        id="selected-work"
        style={{ scrollMarginTop: 30 }}
        aria-labelledby="work-title"
      >
        <div className={s.sectionTitle}>
          <h2 id="work-title">Selected work</h2>
          <span className={s.micro}>01 — 02</span>
        </div>
        <ProjectGrid />
      </section>
      <section className={s.aboutStrip}>
        <div>
          <p className={s.micro}>A LITTLE ABOUT ME</p>
          <h2 style={{ marginTop: 18 }}>
            Curious about people.
            <br />
            Careful with the details.
          </h2>
        </div>
        <div>
          <p>
            I’m Jiyeon, an NJIT student working toward a UX/UI design career. My
            projects explore the moments when someone needs a clearer choice or
            a reason to trust what they see.
          </p>
          <Link className={s.textLink} href="/about" style={{ marginTop: 16 }}>
            More about me →
          </Link>
        </div>
      </section>
      <section className={s.contact}>
        <div>
          <p className={s.micro}>GOOD WORK STARTS WITH A CONVERSATION</p>
          <h2>Let’s make something useful.</h2>
        </div>
        <a className={s.primary} href="mailto:jec87@njit.edu">
          Say hello{" "}
          <span aria-hidden="true">
            <Arrow />
          </span>
        </a>
      </section>
    </div>
  );
}
