# Jiyeon Choi · Individual Improve

## Portfolio and career research

[Hosted portfolio](https://jiyeonchoi.xyz/) · [Portfolio article](https://jiyeonchoi.xyz/portfolio-design) · [Code](../src/app/page.tsx) · [Career research](review-1-individual.md) · [Peer issue](https://github.com/jec87/is373_fall2026/issues/1) · [Design checks](portfolio-refresh.md)

My target role is UX/UI Designer. My portfolio is for a hiring manager who wants to find a skill, a project that demonstrates it, and my individual contribution. The employer research and layout decisions are described in the portfolio article.

### Feedback, change and retry

I recorded a classmate's feedback in [issue #1](https://github.com/jec87/is373_fall2026/issues/1). Before the changes, they said the earlier experience was difficult to navigate and use. I simplified the navigation, removed placeholder content, shortened repeated copy, clarified project ownership and placed direct demo links beside the case studies. I added a résumé download and made the old assistant address open Reset.

The same classmate reviewed the updated portfolio and said it was much better and easier to navigate. This is qualitative feedback. I did not record a timed task or their exact answers to a target-role or skill-identification question.

### Checks and contribution

I chose the UX/UI direction and requested the design changes. AI assisted with implementation, copy and automated checks. The portfolio refresh passed formatting, lint, TypeScript, the production build and fourteen functional browser tests, including navigation, résumé download, phone layouts, theme behavior and the old-app redirect.

[Redesign commit](https://github.com/jec87/is373_fall2026/commit/1fc6257) · [Deployment disk-space fix](https://github.com/jec87/is373_fall2026/commit/b20bf61) · [CI and deployment](https://github.com/jec87/is373_fall2026/actions)

## RAG app and technical research

[Reset](https://jiyeonchoi.xyz/reset) · [Case study](https://jiyeonchoi.xyz/work/portfolio-assistant) · [Code](../rag/reset/recommend.py) · [Source catalog](../rag/reset/activities.json) · [Import](../rag/reset/import_reset.py) · [Evaluation and limitations](reset-release.md) · [Peer issue](https://github.com/jec87/is373_fall2026/issues/1)

### Feedback, change and retry

A classmate found the earlier experience difficult to navigate and use. I replaced the portfolio-question interface with Reset, a study-break finder using guided choices for mood, time, energy and setting. Results cite the original activity, and users can save a receipt in their browser.

The classmate tried Reset and said it was useful and something they could see themselves using. This is feedback on the changed app, rather than a recorded comparison of the same question across both versions.

### Sources, retrieval and bounded decisions

The 18 original demo activities have stable IDs and a source hash. They are free if the listed supplies are already available. The service filters by the explicit selections before Chroma ranks the eligible records. A free-text note affects ranking, but is not parsed as an additional hard constraint.

SmolLM2 receives the selected source description. Unverified wording is replaced with a labeled source excerpt. This does not establish that every result suits the reader. The catalog is small, durations are estimates, and no local event or health claim is implied.

[Reset implementation commit](https://github.com/jec87/is373_fall2026/commit/52942d4) · [Sources visible in the app](https://jiyeonchoi.xyz/reset/sources)

### Actual checks and remaining evidence

Repeated imports stored 18 Reset activities without increasing the count. Real Chroma retrieval and five filter/grounding tests passed in the development workspace. Reset's browser behavior was checked with fixture responses, including no matches and saved receipts after reload. Those tests are separate from a live model evaluation.

The classmate's exact question, retrieved passage, unsupported question and answer were not recorded. A supported/unsupported pair for the earlier portfolio assistant is preserved below. It should not be treated as a classmate test of Reset.

### Earlier prototype evaluation

The old portfolio assistant used five portfolio passages. It retrieved the correct Source Desk passage but generated an inaccurate paraphrase. Tightening the prompt did not fix that wording. A source comparison then displayed a labeled source excerpt. An unsupported budget question correctly returned insufficient information. These were local technical checks, not peer observations.

### Local prompt check

Four imports each reported five stored passages. On two initial runs both questions retrieved portfolio-3. The first answer was “Source Desk is a public course material turned into a cited study guide draft.” It confused the tool with its input. Both budget answers correctly reported insufficient information.

With AI assistance I revised the prompt to ask for an exact sentence, keeping the subject and verb. The existing financial safeguard remains active. [Local before and after results](evidence/is373-prompt-retest.json) record the answers and passages. This is an automated local check, separate from a classmate retry or production test.

### Source comparison

The prompt-only retry repeated the inaccurate wording. With AI assistance I added an exact sentence check. If the wording differs, the app labels the original passage as a source excerpt. A matching sentence can still be irrelevant. A fallback does not count as successful model generation. [Local model outputs and displayed answers](evidence/is373-source-check.json) include a third retrieval question for manual inspection.

### Help received

AI assisted with the implementation, evaluation scripts and documentation. I chose the study-break idea and reviewed the app. My classmate's feedback is reported without identifying them. No task-specific outcome is inferred from their positive feedback.
