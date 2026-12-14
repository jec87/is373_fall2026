"use client";

import Link from "next/link";
import passages from "@/content/passages.json";
import { repo } from "@/content/portfolio";
import { useState } from "react";

type Result = {
  question: string;
  source: string;
  chunk_id: string;
  retrieved_passage: string;
  answer: string;
  answer_mode?: string;
  model: string;
};

export default function RagPage() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const index = result?.retrieved_passage
    ? passages.indexOf(result.retrieved_passage.trim())
    : -1;
  const current = index >= 0 && result?.chunk_id === "portfolio-" + (index + 1);

  const excerpt =
    result?.answer_mode === "source" ||
    result?.answer?.startsWith("Source excerpt: ");
  const insufficient =
    result?.answer === "The source does not provide enough information.";

  async function ask() {
    if (loading || !question.trim()) return;
    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch("/api/rag", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error);
      }

      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ maxWidth: 800, margin: "auto", padding: 32 }}>
      <h1>Portfolio AI Assistant</h1>
      <p>
        Ask questions about my portfolio projects using a retrieval-augmented
        generation system.
      </p>

      <p>
        Experimental prototype using Chroma and SmolLM2. AI answers may contain
        inaccuracies.
      </p>

      <p>
        Try a question about Source Desk, then ask for a detail the notes leave
        out.
      </p>
      <div
        style={{ display: "flex", gap: 12, flexWrap: "wrap", marginBlock: 16 }}
      >
        {[
          "What does Source Desk do?",
          "What was the budget for Source Desk?",
        ].map((example) => (
          <button
            key={example}
            disabled={loading}
            style={{
              padding: 10,
              border: "1px solid currentColor",
              textAlign: "left",
            }}
            onClick={() => {
              setQuestion(example);
              setResult(null);
              setError("");
            }}
          >
            {example}
          </button>
        ))}
      </div>
      <label htmlFor="question">Your question</label>
      <input
        id="question"
        value={question}
        disabled={loading}
        onKeyDown={(event) => {
          if (event.key === "Enter" && !event.nativeEvent.isComposing)
            void ask();
        }}
        maxLength={300}
        onChange={(e) => {
          setQuestion(e.target.value);
          setResult(null);
          setError("");
        }}
        placeholder="What does Source Desk do?"
        style={{
          width: "100%",
          padding: 12,
          margin: "12px 0",
          border: "1px solid currentColor",
          background: "transparent",
          color: "inherit",
          borderRadius: 8,
        }}
      />

      <button
        onClick={ask}
        disabled={loading || !question.trim()}
        style={{
          padding: "12px 24px",
          background: "#333",
          color: "white",
          borderRadius: 8,
        }}
      >
        {loading ? "Generating answer..." : "Ask AI"}
      </button>

      {error && <p role="alert">{error}</p>}

      {result && (
        <section aria-live="polite" style={{ marginTop: 32, lineHeight: 1.8 }}>
          {!current && (
            <p role="alert">
              This passage does not match the current portfolio notes. Check the
              deployed import before relying on this answer.
            </p>
          )}
          <h2>
            {excerpt
              ? "Source excerpt"
              : insufficient
                ? "Insufficient information"
                : "Model answer"}
          </h2>
          {excerpt ? (
            <>
              <p>
                The generated wording did not match the source. Check this
                passage for relevance.
              </p>
              <blockquote>{result.retrieved_passage}</blockquote>
            </>
          ) : (
            <>
              <p>{result.answer}</p>
              <h2>Retrieved passage</h2>
              <p>{result.retrieved_passage}</p>
            </>
          )}

          <h2>Source information</h2>
          <p>Imported document: {result.source}</p>
          <p>Stored chunk: {result.chunk_id}</p>
          {current && (
            <a
              className="text-link"
              href={
                repo +
                "/blob/main/rag/sources/portfolio.txt#L" +
                (2 * index + 1)
              }
            >
              Open cited paragraph ↗
            </a>
          )}
          <p>AI model: {result.model}</p>
        </section>
      )}

      <section style={{ marginTop: 32 }}>
        <h2>Research and evidence</h2>
        <p>
          <Link className="text-link" href="/work/portfolio-assistant">
            Read the RAG case study ↗
          </Link>
        </p>
        <p>
          <a
            className="text-link"
            href={repo + "/blob/main/rag/sources/portfolio.txt"}
          >
            Read all five source passages ↗
          </a>
        </p>
        <p>
          <a
            className="text-link"
            href={
              repo +
              "/blob/main/docs/review-4-individual.md#rag-app-and-technical-research"
            }
          >
            Evaluation record ↗
          </a>
        </p>
        <p>
          <a className="text-link" href={repo}>
            GitHub repository ↗
          </a>
        </p>
      </section>
    </div>
  );
}
