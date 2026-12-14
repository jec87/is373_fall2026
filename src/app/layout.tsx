import { Arrow } from "@/components/arrow";
import type { Metadata } from "next";
import Link from "next/link";
import { ThemePicker } from "@/components/theme-picker";
import { Header } from "@/components/header";
import { defaultTheme, themes, themeStorageKey } from "@/lib/themes";
import "./globals.css";
export const metadata: Metadata = {
  title: {
    default: "Jiyeon Choi · UX/UI Designer",
    template: "%s · Jiyeon Choi",
  },
  description:
    "Jiyeon Choi’s UX/UI portfolio. Explore Reset, a study-break finder, and Source Desk, a source-checked publishing workflow.",
};
const themeScript = `try{var t=localStorage.getItem(${JSON.stringify(themeStorageKey)});if(${JSON.stringify(themes.map((t) => t.id))}.includes(t))document.documentElement.dataset.theme=t}catch(e){}`;
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme={defaultTheme} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <div className="site-shell">
          <Header />
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <footer className="personal-footer">
            <div>
              <Link href="/">Jiyeon Choi</Link>
              <span>UX/UI design · NJIT</span>
            </div>
            <nav aria-label="Social links">
              <a href="https://github.com/jec87">
                GitHub <Arrow />
              </a>
              <a href="https://www.linkedin.com/in/jiyeon-choi-19298b31b/">
                LinkedIn <Arrow />
              </a>
              <a href="mailto:jec87@njit.edu">
                Email <Arrow />
              </a>
            </nav>
            <div className="personal-footer-bottom">
              <Link href="/individual-final">
                Project articles &amp; evidence
              </Link>
              <ThemePicker />
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
