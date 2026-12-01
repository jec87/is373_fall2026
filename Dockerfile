# syntax=docker/dockerfile:1
FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS dependencies
COPY package.json package-lock.json ./
RUN npm ci

FROM dependencies AS development
COPY . .
EXPOSE 3000
CMD ["npm", "run", "dev"]

FROM dependencies AS builder
COPY . .
RUN npm run build

FROM python:3.13-slim-bookworm AS rag-runtime

ENV PATH="/opt/rag-venv/bin:$PATH"
ENV HF_HOME=/opt/rag-cache/huggingface
ENV XDG_CACHE_HOME=/opt/rag-cache

RUN python -m venv /opt/rag-venv
RUN pip install --no-cache-dir torch==2.15.0 --index-url https://download.pytorch.org/whl/cpu
COPY rag/requirements.txt /tmp/requirements.txt
RUN pip install --no-cache-dir -r /tmp/requirements.txt

WORKDIR /app
COPY rag/ ./rag/
RUN python rag/import_documents.py
RUN python rag/answer.py "What is the Digital Closet project?"

FROM base AS production

RUN apt-get update && apt-get install -y --no-install-recommends libsqlite3-0 libgomp1 libssl3 libffi8 libbz2-1.0 liblzma5 libexpat1 && rm -rf /var/lib/apt/lists/*
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
COPY --from=builder --chown=node:node /app/public ./public
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static
COPY --from=rag-runtime /usr/local/ /usr/local/
COPY --from=rag-runtime /opt/rag-venv /opt/rag-venv
COPY --from=rag-runtime --chown=node:node /opt/rag-cache /opt/rag-cache
COPY --from=rag-runtime --chown=node:node /app/rag /app/rag

ENV RAG_PYTHON=/opt/rag-venv/bin/python
ENV HF_HOME=/opt/rag-cache/huggingface
ENV XDG_CACHE_HOME=/opt/rag-cache
ENV HF_HUB_OFFLINE=1
ENV OMP_NUM_THREADS=1

COPY --from=rag-runtime --chown=node:node /root/.cache/chroma /home/node/.cache/chroma

USER node
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:3000/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"
CMD ["node", "server.js"]
