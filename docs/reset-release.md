# Reset · study-break recommender

## What changed

Reset is the new individual demo at /reset. The existing portfolio assistant at
/rag and its historical evaluation remain available. The portfolio demo link
now opens Reset. Its case study keeps the /work/portfolio-assistant URL.

The user chose the study-break idea after reviewing Dopamenu. Reset uses an
original lilac-and-cream interface, an original character, four preference
steps, a surprise pick, source-linked results and receipts saved locally.

Mood, maximum time, energy and setting are explicit constraints. A free-text
note only changes the semantic ranking. A contradiction in that note is not
parsed into a new constraint. All activities are free if the listed supplies
are already available. No local business, health benefit or event is claimed.

## Source to result

The 18 original records in rag/reset/activities.json have stable RST IDs.
The same records appear on /reset/sources. import_reset.py upserts records
into a separate reset Chroma collection with a source hash. At query time
the service rejects stale source hashes, filters eligible IDs, then ranks
only those IDs using Chroma's default embedding function. It returns up to
six choices. Picking a card repeats that retrieval and validates its ID.

SmolLM2 receives only the chosen source description. The app accepts an exact
copy, or labels the source description as a fallback when the model rewrites
it. This checks wording, not usefulness. The browser keeps up to 12 saved
receipts in localStorage. They are not synced to another device or account.

## Alternatives

A keyword match would provide a simpler baseline for the optional note.
Chroma reuses the existing app's vector tooling and supports filtering by ID.
We have not benchmarked it against keywords on a representative study-break
evaluation set. A graph would add curation work without a current requirement
to traverse relationships. The catalog is deliberately small.

## Checks

Checks executed in the development workspace on December 14, 2026.

- Five Python tests passed for source synchronization, all activity filters,
  no matches, invalid preferences and exact-source fallback.
- Real Chroma import ran twice and stored 18 records both times.
- A real creative/drawing query, maximum ten minutes, low energy and desk
  setting returned Window sketch, Desk doodle, Puzzle pause, Object story
  and Desk postcard. All met the four selected constraints.
- ESLint and TypeScript passed.
- Production Next.js build passed.
- All twelve Playwright tests passed in 29.9 seconds using an alternate
  local Chromium executable. Nine cover the existing portfolio. Three cover
  Reset's choice flow, a saved receipt after reload, no results, invalid API
  requests, keyboard start and phone width.
- Browser recommendation responses were fixtures. These checks verify UI
  behavior and do not constitute a live model test.
- Live model verification was blocked by automatic approval review after
  an unidentified request to Microsoft telemetry infrastructure. It was not
  retried. Runtime model results, production import and HTTPS behavior remain
  unverified for this release.
- Genuine classmate review and retry are pending.

## Local setup

From the repository root, activate the existing RAG environment.

    source rag/.venv/bin/activate
    python rag/reset/import_reset.py
    python -m unittest discover -s rag/reset -p 'test_*.py'
    npm run check
    npm run test:e2e

Open /reset in the existing development server. The standard build-time
rag/import_documents.py also imports Reset for production. The model is already
warmed by the existing Dockerfile. No new API key is required.

verify_reset.py can capture a live import, filtered browse, selected result and
no-match check into docs/evidence/reset-local.json when model execution is
available. Review its raw model output and fallback label. No passed result
has been claimed for that check in this release.

## Human review to record

Watch a classmate choose a five-minute low-energy break. Ask them to locate
the source and save the receipt. Have them reopen the app and find it again.
Try a combination with no matches. Record what confused them, the decision
and any code change, then repeat the same task. Link the actual issue and
result here.

## AI assistance and handoff

AI drafted and implemented the catalog, UI, Python service, API and tests.
The user selected the project idea. Peer observations and personal execution
must be recorded only after they occur.

The original datasets and model are not medical advice or verified event
information. Catalog times are estimates, and supplied activities may not
suit every user's access needs. No location permission is requested.

Next verification is the model path on the existing app environment and the
hosted release, followed by classmate review. Do not describe this release
as peer-tested before that happens.

## Peer feedback update

The user reported that a classmate found the earlier experience difficult to
navigate and use. After the redesign, the classmate described the portfolio as
much better and easier to navigate and Reset as useful and something they could
see themselves using. [Issue #1](https://github.com/jec87/is373_fall2026/issues/1) records the feedback.
The classmate's exact retrieval questions and passage results were not recorded.
See [Individual Improve](review-4-individual.md) for the full account.

## Short-break catalog update — December 20, 2026

A tired student choosing at most five minutes, any energy and a desk setting
received an empty shelf. The original seated listening and quiet-pause
activities can be done at a desk, so their setting is now desk (which also
matches indoors). Twelve original five-minute suggestions were added; both
catalogs now contain 30 records. All six moods have a five-minute choice in
each setting when energy is unrestricted. Energy, time, setting and mood remain
strict filters; unsupported combinations still return no matches. Seven Python
tests passed locally, including the reported combination and five-minute coverage.
The normal production image build reimports the source index.
