# Personal portfolio refresh

The user requested a more focused portfolio using dhruvi.live as a design
reference and asked to remove unnecessary material.

## Decisions and visible changes

- The homepage leads with the UX/UI design direction and two selected projects.
- Reset and Source Desk each have a case study link and direct demo link.
- The About page has a concise introduction in place of the YOU placeholder.
- Work, About, Résumé and Contact are the primary navigation paths.
- Field guide and theme studio are not in the main navigation. Their original
  routes remain accessible, and the theme selector is in the footer.
- /rag redirects to /reset. The older API and source files remain for the
  historical evaluation and build dependencies.
- Course research, evaluation and the final submission page are reachable from
  the footer and case studies.
- Main site metadata names Jiyeon Choi instead of the course starter.
- Project ownership and AI assistance are stated in each case study.
- The existing résumé from the user's published IS218 career portfolio is
  copied unchanged to public/resume.docx. Its contents were not updated.

## Visual choices

Cream background, strong type, fine rules and simple project cards keep the
work prominent. Reset uses an actual screenshot captured from the working
local interface. Source Desk uses an original, labeled workflow illustration.
The hosted team page could be retrieved as HTML, but the browser capture
returned an empty response, so no screenshot of that app is claimed.
This is the user's content and an original layout, informed by the reference.

## Verification

- Prettier, ESLint and TypeScript passed.
- Next.js production build passed.
- Browser checks cover the existing themes, keyboard navigation, accessibility
  and original learning tools. New checks cover the four main navigation links,
  the working résumé download, old app redirect, demo links and phone layouts
  across the public portfolio pages.
- Reset's browser tests use fixtures. No new live model or production
  recommendation test was performed during this design change.
- Automated browser verification uses a local Chromium executable. The default
  project configuration remains unchanged for the user's Mac and CI.
- All fourteen functional browser tests passed. A separate screenshot-capture
  check also passed.
- Classmate review and retry remain pending. Neither AI-assisted implementation
  nor automated checks are described as classmate feedback.

## Handoff

The update does not alter the RAG model, datasets, Docker setup or deployment
workflows. Review the local site before committing the files. The final
submission URL is unchanged at /individual-final. Confirm the published
release and a real classmate's task after deployment.

## Peer feedback update

The user reported that a classmate found the earlier experience difficult to
navigate and use. After the redesign, the classmate described the portfolio as
much better and easier to navigate and Reset as useful and something they could
see themselves using. [Issue #1](https://github.com/jec87/is373_fall2026/issues/1) records the feedback.
The classmate's exact retrieval questions and passage results were not recorded.
See [Individual Improve](review-4-individual.md) for the full account.
