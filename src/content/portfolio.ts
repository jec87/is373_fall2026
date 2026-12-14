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
    title: "Portfolio AI Assistant",
    discipline: "Individual / Retrieval-augmented generation",
    image: "/is373/passage.svg",
    imageAlt:
      "A question leads to a highlighted passage and an answer with a source.",
    summary: "Can a reader check where an AI answer came from?",
    contribution:
      "I chose Chroma, curated the project summaries and tested the earlier release against supported and unsupported questions. AI assisted with implementation and debugging.",
    problem:
      "A confident answer can hide a gap in a source. A visitor needs to see what the assistant read before deciding whether to trust it.",
    process:
      "I split my portfolio notes into five paragraphs. The importer upserts each paragraph into Chroma under a stable ID. Chroma retrieves the closest passage for a question, and SmolLM2 generates a short answer from that passage. For this small collection, I wanted passage search without managing a PostgreSQL server or defining relationships in Neo4j.",
    outcome:
      "In my December 6 check, a budget question produced an invented $10,000 figure. I tightened the prompt and added a check for unsupported financial questions. The repeat test reported insufficient information. That test used the previous data set.",
    reflection:
      "The financial check covers specific words. A different unsupported question can still produce an error. I added a link to the source paragraph so readers can compare it with the answer. Try asking what Source Desk does, then ask for its budget.",
    demo: "/rag",
    repository: repo + "/tree/main/rag",
    evidence: repo + "/blob/main/docs/review-3-rag.md",
    record:
      repo +
      "/blob/main/docs/review-4-individual.md#rag-app-and-technical-research",
    source: repo + "/blob/main/rag/sources/portfolio.txt",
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
