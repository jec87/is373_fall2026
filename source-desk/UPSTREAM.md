# Source Desk deployment attribution

This is Jiyeon Choi’s separate deployment of the Source Desk team project, adapted from https://github.com/BombayV/is373-group-project at commit 986f9ac6576c2d084c3033b7b68196e8a85dc56b. The original backend, interface, publishing workflow and PostgreSQL schema are team code, not newly authored individual work.

AI-assisted changes for this copy replace Groq generation with Gemini, configure the allowed website origin, deploy isolated app/database services on Jiyeon’s existing server, provision her account, and label review timestamps UTC. The permitted source summaries retain their original attribution and recorded access dates.

This database starts empty. It does not copy Sebastian’s accounts, passwords, published guides, approval decisions or prior tests. Tests of this copy establish results for this copy only. A real different reviewer must approve a revision after Jiyeon edits it. Never create a second identity to simulate peer review.

No live model call or server deployment was performed during package preparation. Five mocked-provider/configuration tests passed. Python/JavaScript/shell syntax and YAML structure were checked. The manual deployment workflow runs the inherited PostgreSQL workflow tests plus the five new tests against a separate test database before deploying.

Official provider documentation:
- https://ai.google.dev/gemini-api/docs/structured-output
- https://ai.google.dev/gemini-api/docs/pricing
- https://jina.ai/embeddings/
