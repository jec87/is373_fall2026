# Jiyeon Choi · Individual Improve

## Portfolio and career research

[Hosted portfolio](https://jiyeonchoi.xyz/) · [Portfolio article](https://jiyeonchoi.xyz/portfolio-design) · [Code](../src/app/page.tsx) · [Career research](review-1-individual.md) · [Previous checks](review-3-portfolio.md) · [Issues](https://github.com/jec87/is373_fall2026/issues)

My target reader is a hiring manager assessing a UX/UI Designer. The [Palantir posting](https://jobs.lever.co/palantir/4c0fb3a1-8256-4d14-9a27-23727235752e) describes building consistent interactions through reusable components. I used one [case study template](../src/app/work/%5Bslug%5D/page.tsx) and moved my contribution, demo and code together above each cover. I removed a repeated links block. The [assistant](https://jiyeonchoi.xyz/work/portfolio-assistant) demonstrates source inspection. [Source Desk](https://jiyeonchoi.xyz/work/source-desk) identifies my research contribution separately from the implementation.

**Peer check pending.** Ask a classmate to name the role, identify one skill and find work demonstrating it. Ask which Source Desk decision was mine. Record where they looked first and what they found. Link their issue and the resulting change, then repeat the same task and record their actual result.

## RAG app and technical research

[Assistant](https://jiyeonchoi.xyz/rag) · [Article](https://jiyeonchoi.xyz/work/portfolio-assistant) · [Source](../rag/sources/portfolio.txt) · [Importer](../rag/import_documents.py) · [Generator](../rag/answer.py) · [Technical comparison](review-2-rag.md) · [Previous evaluation](review-3-rag.md) · [Issues](https://github.com/jec87/is373_fall2026/issues)

Chroma lets this small collection retrieve a matching paragraph without a separate PostgreSQL service or a graph schema. Each blank-line-separated paragraph gets a stable ID. The app displays the retrieved passage and opens the matching source line when the ID and text agree. A mismatch warns the reader. The December 6 results concern the old collection. The table records the latest local checks.

| Question | What to inspect | Current result |
| --- | --- | --- |
| What does Source Desk do? | Look for portfolio-3, line 5. Compare the answer with the cited draft and editor decision. | Source excerpt shown |
| What was the budget for Source Desk? | No passage gives a budget. The answer should state that information is missing. | Passed locally |

### Local prompt check

Four imports each reported five stored passages. On two initial runs both questions retrieved portfolio-3. The first answer was “Source Desk is a public course material turned into a cited study guide draft.” It confused the tool with its input. Both budget answers correctly reported insufficient information.

With AI assistance I revised the prompt to ask for an exact sentence, keeping the subject and verb. The existing financial safeguard remains active. [Local before and after results](evidence/is373-prompt-retest.json) record the answers and passages. This is an automated local check, separate from a classmate retry or production test.

### Source comparison

The prompt-only retry repeated the inaccurate wording. With AI assistance I added an exact sentence check. If the wording differs, the app labels the original passage as a source excerpt. A matching sentence can still be irrelevant. A fallback does not count as successful model generation. [Local model outputs and displayed answers](evidence/is373-source-check.json) include a third retrieval question for manual inspection.

**Peer check pending.** Watch the same classmate ask both questions. Record the actual passage ID, answer and any confusion. Link the issue and fix, then rerun both questions and record the new results. The financial safeguard covers specific words and cannot guarantee every answer.

AI helped implement and document the revised pages. The navigation and citation changes above are design changes awaiting peer evaluation.
