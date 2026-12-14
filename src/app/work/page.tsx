import Link from "next/link";
import Image from "next/image";
import { projects } from "@/content/portfolio";
import { PageIntro } from "@/components/page-intro";
export const metadata = { title: "Work" };
export default function Work() {
  return (
    <div className="section-pad">
      <PageIntro
        number="PORTFOLIO / SELECTED WORK"
        title="Show the work. Share the thinking."
      >
        <p>
          Selected academic projects exploring user research, interface design,
          and product development.
        </p>
      </PageIntro>
      <div className="work-list">
        {projects.map((project, i) => (
          <article
            key={project.slug}
            style={{
              display: "grid",
              gridTemplateColumns:
                "repeat(auto-fit, minmax(min(100%, 22rem), 1fr))",
              alignItems: "center",
              gap: "clamp(1rem, 4vw, 4rem)",
              paddingBlock: "2rem",
              borderTop: "2px solid currentColor",
            }}
          >
            <Link
              href={`/work/${project.slug}`}
              aria-label={`Open ${project.title} case study`}
            >
              <Image
                src={project.image}
                alt={project.imageAlt}
                width={800}
                height={560}
                style={{
                  display: "block",
                  width: "100%",
                  height: "auto",
                  border: "2px solid currentColor",
                }}
              />
            </Link>
            <div>
              <p className="eyebrow">0{i + 1} / CASE STUDY</p>
              <h2
                style={{
                  fontSize: "clamp(2rem, 4vw, 4rem)",
                  lineHeight: 1.05,
                  marginBlock: "1rem",
                }}
              >
                <Link href={`/work/${project.slug}`}>{project.title}</Link>
              </h2>
              <p>{project.summary}</p>
              <p className="small-note">{project.discipline}</p>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "0.5rem 1.3rem",
                  marginTop: "1rem",
                }}
              >
                <Link
                  className="text-link"
                  href={project.demo}
                  aria-label={`Try the demo for ${project.title}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: 44,
                    border: "2px solid currentColor",
                    padding: "0.45rem 0.9rem",
                    textDecoration: "none",
                  }}
                >
                  Try the demo <span aria-hidden="true">&nbsp;↗</span>
                </Link>
                <Link
                  className="text-link"
                  href={`/work/${project.slug}`}
                  aria-label={`Read the case study for ${project.title}`}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    minHeight: 44,
                  }}
                >
                  Read the case study <span aria-hidden="true">&nbsp;→</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
