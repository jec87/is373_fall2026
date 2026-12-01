# Review 2 — RAG Application

## Purpose

I built a portfolio AI assistant that allows visitors to ask questions about my academic projects.

## Technical Implementation

- Next.js provides the website interface and API.
- Python handles document import, retrieval, and generation.
- Chroma stores document chunks and embeddings.
- all-MiniLM-L6-v2 creates embeddings for similarity search.
- SmolLM2-135M-Instruct generates answers using retrieved passages.
- Docker packages the application and its dependencies.

## Import Record

Source: rag/sources/portfolio.txt

The source contains original summaries of my academic projects.
It does not contain private interview transcripts or personal participant information.

The import script divided the document into five chunks and stored them in Chroma.

- portfolio-1: Career introduction
- portfolio-2: Netflix UX Research
- portfolio-3: Digital Closet
- portfolio-4: My Best Friends Closet
- portfolio-5: Project completion status

## Testing

Three retrieval questions successfully returned their relevant project chunks.

The initial AI answer included unsupported information.
I improved the prompt to request a short answer grounded in the retrieved passage.
The revised Netflix answer correctly identified interviews, qualitative coding, and affinity mapping.

The local website API successfully returned an AI-generated answer, source document, chunk ID, and retrieved passage.

The production Docker image initially failed because a SQLite system library was missing.
After installing the required libraries, the container successfully generated an answer.

## Evidence

- [Imported source](../rag/sources/portfolio.txt)
- [Import script](../rag/import_documents.py)
- [Retrieval tests](evidence/rag-retrieval.txt)
- [Original AI answer](evidence/rag-generation-before.json)
- [Improved AI answer](evidence/rag-generation-after.json)
- [Local API test](evidence/rag-api-test.json)
- [Docker API test](evidence/rag-docker-test.json)

## Research Sources

- Chroma: https://docs.trychroma.com/
- pgvector: https://github.com/pgvector/pgvector
- Neo4j: https://neo4j.com/docs/
- RAG research paper: https://arxiv.org/abs/2005.11401
- AI model: https://huggingface.co/HuggingFaceTB/SmolLM2-135M-Instruct

I selected Chroma because it supports persistent local vector storage and is suitable for a small prototype.

## Limitations

The application is an experimental prototype.
The dataset contains only five chunks.
The small AI model may generate inaccurate or incomplete answers.
The application processes one AI request at a time.
Production hosting and performance still require verification.

## AI Assistance

I used ChatGPT to assist with implementation, debugging, prompt improvement, and documentation. I executed the commands and tested the application.

## Hosted Verification — December 1, 2026

The production deployment and CI workflows passed for commit ae5c37b.

The hosted RAG API returned HTTP 200 and correctly identified the Netflix research methods.

An overlapping request initially returned HTTP 429 because the application allows one request at a time. Retrying successfully returned an answer.

- Hosted application: https://jiyeonchoi.xyz/rag
- [Hosted test evidence](evidence/rag-hosted-test.json)
