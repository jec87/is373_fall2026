import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
const run = promisify(execFile);
export const runtime = "nodejs";
let busy = false;
export async function POST(request: Request) {
  let data;
  try {
    if (Number(request.headers.get("content-length")) > 5000)
      return Response.json({ error: "Request too long." }, { status: 413 });
    const body = await request.text();
    if (body.length > 5000)
      return Response.json({ error: "Request too long." }, { status: 413 });
    data = JSON.parse(body);
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data) ||
      !["browse", "answer"].includes(data.action) ||
      ![
        "tired",
        "overwhelmed",
        "restless",
        "creative",
        "bored",
        "social",
      ].includes(data.mood) ||
      ![5, 10, 15, 20, 30].includes(data.minutes) ||
      !["any", "low", "medium", "high"].includes(data.energy) ||
      !["any", "desk", "indoors", "outdoors"].includes(data.place) ||
      typeof data.note !== "string" ||
      data.note.length > 300 ||
      (data.action === "answer" && !/^RST-\d{2}$/.test(data.id ?? ""))
    ) {
      return Response.json(
        { error: "Check your break choices and try again." },
        { status: 400 },
      );
    }
  } catch {
    return Response.json({ error: "Invalid request." }, { status: 400 });
  }
  if (busy)
    return Response.json(
      { error: "Another recommendation is being prepared. Try again shortly." },
      { status: 429 },
    );
  busy = true;
  try {
    const python =
      process.env.RAG_PYTHON ||
      path.join(process.cwd(), "rag/.venv/bin/python");
    const { stdout } = await run(
      python,
      [
        path.join(process.cwd(), "rag/reset/recommend.py"),
        JSON.stringify(data),
      ],
      { timeout: 120000, maxBuffer: 1024 * 1024 },
    );
    return Response.json(JSON.parse(stdout));
  } catch {
    return Response.json(
      {
        error:
          "The recommendation service is unavailable. Check the Reset import and Python environment.",
      },
      { status: 503 },
    );
  } finally {
    busy = false;
  }
}
