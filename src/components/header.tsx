"use client";
import { Arrow } from "@/components/arrow";
import Link from "next/link";
import { usePathname } from "next/navigation";
export function Header() {
  const path = usePathname();
  return (
    <header className="personal-header">
      <Link className="personal-mark" href="/" aria-label="Jiyeon Choi home">
        jc<span>✳</span>
      </Link>
      <nav aria-label="Main navigation">
        <Link
          href="/work"
          aria-current={path.startsWith("/work") ? "page" : undefined}
        >
          Work
        </Link>
        <Link
          href="/about"
          aria-current={path === "/about" ? "page" : undefined}
        >
          About
        </Link>
        <a href="/resume.docx" download>
          Résumé <Arrow />
        </a>
        <a href="mailto:jec87@njit.edu">
          Let’s talk <Arrow />
        </a>
      </nav>
    </header>
  );
}
