"use client";

import { useState } from "react";

type Result = {
  question: string;
  source: string;
  chunk_id: string;
  retrieved_passage: string;
  answer: string;
  model: string;
};

export default function RagPage() {
  const [question, setQuestion] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function ask() {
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

      <label htmlFor="question">Your question</label>
      <input
        id="question"
        value={question}
        maxLength={300}
        onChange={(e) => setQuestion(e.target.value)}
        placeholder="What is the Digital Closet project?"
        style={{
          width: "100%",
          padding: 12,
          margin: "12px 0",
          border: "1px solid gray",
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
        <section style={{ marginTop: 32, lineHeight: 1.8 }}>
          <h2>AI-generated answer</h2>
          <p>{result.answer}</p>

          <h2>Retrieved passage</h2>
          <p>{result.retrieved_passage}</p>

          <h2>Source information</h2>
          <p>Imported document: {result.source}</p>
          <p>Stored chunk: {result.chunk_id}</p>
          <p>AI model: {result.model}</p>
        </section>
      )}

      <section style={{ marginTop: 32 }}>
        <h2>Research and evidence</h2>
        <p>
          <a href="https://github.com/jec87/is373_fall2026">
            GitHub repository
          </a>
        </p>
        <p>
          <a href="https://github.com/jec87/is373_fall2026/blob/main/docs/evidence/rag-retrieval.txt">
            Retrieval test evidence
          </a>
        </p>
      </section>
    </div>
  );
}
