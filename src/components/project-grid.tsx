import { Arrow } from "@/components/arrow";
import Image from "next/image";
import Link from "next/link";
import { projects } from "@/content/portfolio";
import s from "@/app/portfolio.module.css";
export function ProjectGrid() {
  return (
    <div className={s.projects}>
      {projects.map((p, i) => (
        <article className={s.project} key={p.slug}>
          <Link
            href={"/work/" + p.slug}
            className={s.visual}
            aria-label={"Read " + p.title + " case study"}
          >
            <span className={s.number}>
              0{i + 1} / {i === 0 ? "INDIVIDUAL" : "TEAM"}
            </span>
            <Image
              src={p.image}
              alt={p.imageAlt}
              width={1000}
              height={760}
              loading={i === 0 ? "eager" : "lazy"}
              sizes="(max-width: 570px) 90vw, 45vw"
            />
            <span className={s.visualArrow} aria-hidden="true">
              <Arrow />
            </span>
          </Link>
          <div className={s.projectMeta}>
            <span>
              {i === 0
                ? "Interaction design · RAG"
                : "Content design · Source review"}
            </span>
            <span>2026</span>
          </div>
          <h3>
            <Link href={"/work/" + p.slug}>
              {i === 0 ? "Reset" : "Source Desk"}
            </Link>
          </h3>
          <p>
            {i === 0
              ? "A guided study-break finder that turns a few choices into a source-linked recommendation."
              : "A publishing workflow that keeps an editor’s source check between an AI draft and its readers."}
          </p>
          <div className={s.projectLinks}>
            <Link className={s.textLink} href={"/work/" + p.slug}>
              Read case study →
            </Link>
            <a className={s.textLink} href={p.demo}>
              Try the demo <Arrow />
            </a>
          </div>
        </article>
      ))}
    </div>
  );
}
