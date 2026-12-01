import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";

const run = promisify(execFile);
export const runtime = "nodejs";

let busy = false;

export async function POST(request: Request) {
  try {
    const { question } = await request.json();

    if (
      typeof question !== "string" ||
      !question.trim() ||
      question.length > 300
    ) {
      return Response.json(
        { error: "Enter a question between 1 and 300 characters." },
        { status: 400 },
      );
    }

    if (busy) {
      return Response.json(
        { error: "Please wait for the current answer to finish." },
        { status: 429 },
      );
    }

    busy = true;

    try {
      const python =
        process.env.RAG_PYTHON ||
        path.join(process.cwd(), "rag/.venv/bin/python");

      const { stdout } = await run(
        python,
        [path.join(process.cwd(), "rag/answer.py"), question],
        { timeout: 120000 },
      );

      return Response.json(JSON.parse(stdout));
    } finally {
      busy = false;
    }
  } catch {
    return Response.json(
      { error: "The RAG service could not generate an answer." },
      { status: 500 },
    );
  }
}
