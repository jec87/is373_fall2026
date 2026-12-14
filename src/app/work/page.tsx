import { Arrow } from "@/components/arrow";
import { ProjectGrid } from "@/components/project-grid";
import s from "../portfolio.module.css";
export const metadata = { title: "Selected work" };
export default function Work() {
  return (
    <div className={s.page}>
      <header className={s.pageIntro}>
        <p className={s.micro}>SELECTED WORK / 2026</p>
        <h1>
          Small decisions.
          <br />
          Considered experiences.
        </h1>
        <p>
          Two projects exploring choice, evidence, and the people using
          AI-enabled tools.
        </p>
      </header>
      <ProjectGrid />
      <div className={s.contact}>
        <h2>Want to know more?</h2>
        <a href="mailto:jec87@njit.edu" className={s.primary}>
          Let’s talk <Arrow />
        </a>
      </div>
    </div>
  );
}
