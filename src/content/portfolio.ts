export const portfolio = {
  name: "Jiyeon Choi",
  role: "Aspiring UX/UI Designer",
  intro:
    "I create simple, thoughtful digital experiences by combining design, technology, and an understanding of how people interact with products.",
  email: "jec87@njit.edu",
  github: "https://github.com/jec87",
};
export const repo = "https://github.com/jec87/is373_fall2026";
export const group = "https://github.com/BombayV/is373-group-project";
export const projects = [
  {
    slug: "portfolio-assistant",
    title: "Reset · Study Break Finder",
    discipline: "Individual / RAG and interaction design",
    image: "/is373/reset.svg",
    imageAlt:
      "Reset guides a student through mood, time, energy and setting to a source-linked break.",
    summary: "A small break that fits the moment.",
    contribution:
      "I chose a study-break use case and requested a guided experience inspired by Dopamenu. AI assisted with the catalog, interface, retrieval and tests. My role includes choosing the scope and reviewing actual checks.",
    problem:
      "A student between study sessions wants a break that fits their available time, energy and setting.",
    process:
      "Reset filters an original catalog by mood, maximum time, energy and setting before ranking eligible passages in Chroma. The selected passage goes to SmolLM2. A strict source check replaces unverified wording with a labeled source description.",
    outcome:
      "The prototype includes a four-step flow, a surprise pick, a source catalog and receipts saved in the browser. The original portfolio assistant remains available at /rag. Evaluation and release notes distinguish automated checks from peer review.",
    reflection:
      "Time estimates are approximate and the activity set is small. A mood choice narrows the catalog, while a free-text note only helps rank remaining choices. The system cannot infer every constraint from a note. Source copying protects wording but does not establish that an activity is useful to a particular person.",
    demo: "/reset",
    repository: repo + "/tree/main/rag/reset",
    evidence: repo + "/blob/main/docs/reset-release.md#checks",
    record: repo + "/blob/main/docs/reset-release.md",
    source: "/reset/sources",
  },
  {
    slug: "source-desk",
    title: "Source Desk",
    discipline: "Team / Editorial workflow",
    image: "/is373/review.svg",
    imageAlt:
      "A cited draft reaches an editor who can approve it or return it for revision.",
    summary: "When is an AI-generated study guide ready to publish?",
    contribution:
      "I traced the human approval requirement to the course brief, compared vector and graph retrieval, and designed a citation check with AI assistance. I raised the risk of edits at an unchanged URL. BombayV directed the AI-assisted implementation and published the guide.",
    problem:
      "An IS373 student needs a short checklist. An editor needs to verify that every claim in it still matches the course brief.",
    process:
      "I followed the educational publishing example in the original brief through to a draft claim about human approval. The team system ranks three paraphrases with pgvector and passes two to Groq. The editor checks the original passages and records a decision before publication.",
    outcome:
      "The team recorded ten passing workflow tests and confirmed publication of version 2. A changed imported source now withdraws affected output until a fresh draft is reviewed. These are team results.",
    reflection:
      "A working URL can point to changed instructions. Comparing imported snapshots catches changes after import. An editor still has to open the original page to find changes that have not been imported.",
    demo: "https://portfolio.bombayv.com/team/",
    repository: group,
    evidence:
      group + "/blob/main/docs/project-record.md#checks-and-improvement",
    record:
      group +
      "/blob/main/README.md#jiyeon-choi--source-trace-and-citation-check",
    source:
      "https://kaw393939.github.io/is373-studio/projects/group.html#choose-a-bounded-problem",
  },
];
