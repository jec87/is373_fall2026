# Review 3 - RAG Checked Release

Date: December 6, 2026

## Purpose

The RAG application answers questions about my academic projects
using retrieved information from my portfolio source document.

## Changes

- Updated the source to match my current portfolio.
- Removed outdated project information from the active dataset.
- Added Digital Closet and Bench & Bolt information.
- Improved the prompt and added a safeguard for unsupported
  financial questions.

## Technical research

I selected Chroma because persistent vector storage is suitable
for a small RAG prototype. PostgreSQL with pgvector and Neo4j
were considered as alternatives.

[Technical research and alternatives](review-2-rag.md)

## Local checks

The database contained five chunks before and after reimporting.
Consistent chunk IDs and upsert prevented duplicate records.

All five chunks remained available after reopening the database
in a separate Python process.

The supported Digital Closet and Bench & Bolt questions returned
answers grounded in their retrieved passages.

An earlier unsupported budget question produced an invented
$10,000 answer. After improving the prompt and adding a safeguard,
the application correctly stated that the source did not provide
enough information.

## Hosted checks

- Digital Closet features question: passed.
- Bench & Bolt description question: passed.
- Unsupported budget question: passed.
- Unsupported GET request: HTTP 405.
- Empty question: HTTP 400.

The hosted application was checked after deployment.

## Permissions

The public API accepts questions but does not expose document
import or deletion operations. The import script uses a fixed
source file containing academic project summaries.

The database and Python virtual environment are not tracked by Git.

## CI and deployment

CI and production deployment passed.

Release commit: fd04b13

## Evidence

- [Current source](../rag/sources/portfolio.txt)
- [Import script](../rag/import_documents.py)
- [Answer generation](../rag/answer.py)
- [Repeated import](evidence/rag-final-import.txt)
- [Persistence test](evidence/rag-persistence.txt)
- [Digital Closet answer](evidence/rag-digital-closet-final.json)
- [Bench & Bolt answer](evidence/rag-bench-and-bolt-final.json)
- [Unsupported answer](evidence/rag-unsupported-final.json)
- [Earlier incorrect answer](evidence/rag-unsupported-before.json)
- [Earlier corrected answer](evidence/rag-unsupported-after.json)

## Limitations

The dataset contains only five chunks.
The financial-question safeguard does not prevent every possible
AI hallucination.
Persistence was verified across local Python processes, not a
controlled production server restart.
The public question endpoint does not have authenticated
user-level permissions.
The automated website checks are separate from the manual RAG tests.

## AI assistance

AI assisted with implementation, debugging, prompt improvements,
and documentation. I executed the commands, reviewed the answers,
and tested the hosted application.

## Links

- [Hosted RAG application](https://jiyeonchoi.xyz/rag)
- [Release version](https://github.com/jec87/is373_fall2026/commit/fd04b13)
- [Setup instructions](setup-mac.md)
- [Running the application](run-the-app.md)
- [Automated checks](https://github.com/jec87/is373_fall2026/actions)
