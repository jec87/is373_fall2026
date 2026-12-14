"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import s from "./reset.module.css";
type Prefs = {
  mood: string;
  minutes: number;
  energy: string;
  place: string;
  note: string;
};
type Item = {
  id: string;
  title: string;
  steps: string;
  minutes: number;
  energy: string;
  place: string;
  supplies: string;
  passage?: string;
};
type Receipt = {
  item: Item;
  answer: string;
  mode: string;
  model: string;
  version: string;
};
const moods = [
  ["tired", "☾", "Tired"],
  ["overwhelmed", "≈", "Overwhelmed"],
  ["restless", "ϟ", "Restless"],
  ["creative", "✳", "Creative"],
  ["bored", "◇", "Bored"],
  ["social", "♡", "Social"],
];
const initial: Prefs = {
  mood: "bored",
  minutes: 10,
  energy: "any",
  place: "any",
  note: "",
};
const labels = ["Mood", "Time", "Energy", "Setting"];
export default function Reset() {
  const [stage, setStage] = useState(-1);
  const [prefs, setPrefs] = useState<Prefs>(initial);
  const [items, setItems] = useState<Item[]>([]);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [saved, setSaved] = useState<Receipt[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [storageOK, setStorageOK] = useState(true);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const rows = JSON.parse(localStorage.getItem("reset-saved-v1") || "[]");
        if (Array.isArray(rows))
          setSaved(
            rows
              .filter((x) => x?.item?.id && typeof x.answer === "string")
              .slice(0, 12),
          );
      } catch {
        setStorageOK(false);
      }
      setReady(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);
  function go(n: number) {
    setError("");
    setShowSaved(false);
    setStage(n);
    requestAnimationFrame(() => title.current?.focus({ preventScroll: true }));
  }
  function update<K extends keyof Prefs>(key: K, value: Prefs[K]) {
    setPrefs((p) => ({ ...p, [key]: value }));
  }
  async function request(
    action: "browse" | "answer",
    settings: Prefs = prefs,
    id?: string,
    surprise = false,
  ) {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError("");
    setShowSaved(false);
    try {
      const response = await fetch("/api/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...settings, action, id }),
      });
      const data = await response.json();
      if (!response.ok || data.error)
        throw new Error(data.error || "Please try again.");
      if (action === "browse") {
        setItems(data.items);
        setReceipt(null);
        setStage(4);
        if (surprise && data.items.length) {
          const pick =
            data.items[
              crypto.getRandomValues(new Uint32Array(1))[0] % data.items.length
            ];
          // Same service validates the choice against the current source and preferences.
          const res = await fetch("/api/reset", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              ...settings,
              action: "answer",
              id: pick.id,
            }),
          });
          const answer = await res.json();
          if (!res.ok || answer.error)
            throw new Error(answer.error || "Could not prepare this pick.");
          setReceipt(answer);
          setStage(5);
        }
      } else {
        setReceipt(data);
        setStage(5);
      }
      requestAnimationFrame(() =>
        title.current?.focus({ preventScroll: true }),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Please try again.");
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function handleSurprise() {
    const random = {
      ...prefs,
      mood: moods[
        crypto.getRandomValues(new Uint32Array(1))[0] % moods.length
      ][0],
    };
    setPrefs(random);
    void request("browse", random, undefined, true);
  }
  function save() {
    if (!receipt) return;
    const next = [
      receipt,
      ...saved.filter((r) => r.item.id !== receipt.item.id),
    ].slice(0, 12);
    try {
      localStorage.setItem("reset-saved-v1", JSON.stringify(next));
      setSaved(next);
    } catch {
      setStorageOK(false);
    }
  }
  const selectedSaved =
    !!receipt && saved.some((x) => x.item.id === receipt.item.id);
  const heading = showSaved
    ? "Your saved breaks."
    : stage === -1
      ? "A little pause. A fresh start."
      : stage === 0
        ? "How are you feeling?"
        : stage === 1
          ? "How long is your break?"
          : stage === 2
            ? "How much energy do you have?"
            : stage === 3
              ? "Where will you take it?"
              : stage === 4
                ? "Your break shelf."
                : "Your moment to reset.";
  return (
    <div className={s.shell}>
      <div className={s.machine}>
        <header className={s.top}>
          <Link href="/individual-final" className={s.brand}>
            <span aria-hidden="true">✳</span> RESET
          </Link>
          <span className={s.tag}>MAKE ROOM FOR A LITTLE PAUSE</span>
          <button
            disabled={busy}
            onClick={() => {
              setShowSaved(!showSaved);
              setError("");
            }}
            aria-pressed={showSaved}
          >
            Saved ({saved.length})
          </button>
        </header>
        <div className={s.body}>
          {stage >= 0 && stage < 4 && !showSaved && (
            <ol className={s.progress}>
              {labels.map((l, i) => (
                <li key={l} aria-current={i === stage ? "step" : undefined}>
                  <span className={i <= stage ? s.done : ""} />
                  <button disabled={busy} onClick={() => go(i)}>
                    {l}
                  </button>
                </li>
              ))}
            </ol>
          )}
          <div className={s.kicker}>
            {showSaved
              ? "KEPT ON THIS DEVICE"
              : stage < 0
                ? "YOUR STUDY BREAK COMPANION"
                : stage < 4
                  ? "0" + (stage + 1) + " / " + labels[stage].toUpperCase()
                  : stage === 4
                    ? "CURATED IDEAS / YOUR CHOICES"
                    : "ONE SMALL THING, JUST FOR NOW"}
          </div>
          {stage < 0 && !showSaved && (
            <div className={s.mascot} aria-hidden="true">
              <div>
                ◡ ◡<span>⌣</span>
              </div>
              <i>✦</i>
            </div>
          )}
          <h1 ref={title} tabIndex={-1}>
            {heading}
          </h1>
          {showSaved ? (
            <div className={s.grid}>
              {!saved.length && (
                <p>
                  No saved breaks yet. Find a pick you like and save its
                  receipt.
                </p>
              )}
              {saved.map((r) => (
                <button
                  key={r.item.id}
                  className={s.card}
                  onClick={() => {
                    setReceipt(r);
                    setShowSaved(false);
                    setStage(5);
                  }}
                >
                  <span>
                    {r.item.minutes} MIN · {r.item.place}
                  </span>
                  <strong>{r.item.title}</strong>
                  <span>Open saved receipt ↗</span>
                </button>
              ))}
            </div>
          ) : stage === -1 ? (
            <>
              <p className={s.lead}>
                How would you like to spend the space between study sessions?
              </p>
              <label className={s.label} htmlFor="reset-note">
                Tell me a little, if you like
              </label>
              <textarea
                id="reset-note"
                value={prefs.note}
                maxLength={300}
                disabled={busy}
                onChange={(e) => update("note", e.target.value)}
                placeholder="I’ve been staring at my screen and want to make something…"
                rows={3}
              />
              <div className={s.actions}>
                <button
                  className={s.primary}
                  disabled={busy}
                  onClick={() => go(0)}
                >
                  Find my break <span>→</span>
                </button>
                <button disabled={busy} onClick={() => handleSurprise()}>
                  Surprise me ✦
                </button>
              </div>
              <p className={s.note}>
                18 original demo ideas · free with supplies you already have ·
                no account needed
              </p>
            </>
          ) : stage === 0 ? (
            <>
              <p className={s.lead}>
                Pick the feeling that fits best right now.
              </p>
              <div className={s.grid}>
                {moods.map(([id, icon, label]) => (
                  <button
                    key={id}
                    disabled={busy}
                    aria-pressed={prefs.mood === id}
                    className={s.choice}
                    onClick={() => update("mood", id)}
                  >
                    <span aria-hidden="true">{icon}</span>
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : stage === 1 ? (
            <>
              <p className={s.lead}>
                Leave a little room before the next thing.
              </p>
              <div className={s.rangeHead}>
                <label htmlFor="break-time">Maximum time</label>
                <strong>{prefs.minutes} minutes</strong>
              </div>
              <input
                id="break-time"
                type="range"
                min={0}
                max={4}
                step={1}
                value={[5, 10, 15, 20, 30].indexOf(prefs.minutes)}
                onChange={(e) =>
                  update("minutes", [5, 10, 15, 20, 30][Number(e.target.value)])
                }
              />
              <div className={s.grid}>
                {[5, 10, 15, 20, 30].map((m) => (
                  <button
                    key={m}
                    aria-pressed={prefs.minutes === m}
                    onClick={() => update("minutes", m)}
                  >
                    {m} minutes
                  </button>
                ))}
              </div>
            </>
          ) : stage === 2 ? (
            <>
              <p className={s.lead}>
                Choose the effort you feel comfortable with.
              </p>
              <div className={s.grid}>
                {[
                  [
                    "low",
                    "Keep it gentle",
                    "Quiet, seated, or very little effort.",
                  ],
                  [
                    "medium",
                    "A little movement",
                    "Make something or take a short walk.",
                  ],
                  ["high", "Something lively", "A little music and movement."],
                  ["any", "Anything goes", "Show all energy levels."],
                ].map(([id, name, desc]) => (
                  <button
                    key={id}
                    aria-pressed={prefs.energy === id}
                    className={s.choice}
                    onClick={() => update("energy", id)}
                  >
                    <strong>{name}</strong>
                    <small>{desc}</small>
                  </button>
                ))}
              </div>
            </>
          ) : stage === 3 ? (
            <>
              <p className={s.lead}>
                Pick a setting you can comfortably access.
              </p>
              <div className={s.grid}>
                {[
                  ["desk", "At my desk"],
                  ["indoors", "Anywhere indoors"],
                  ["outdoors", "Outside"],
                  ["any", "Any setting"],
                ].map(([id, label]) => (
                  <button
                    key={id}
                    aria-pressed={prefs.place === id}
                    className={s.choice}
                    onClick={() => update("place", id)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </>
          ) : stage === 4 ? (
            <>
              <p className={s.lead}>
                {prefs.mood} · up to {prefs.minutes} minutes · {prefs.energy}{" "}
                energy · {prefs.place}
              </p>
              {!items.length && (
                <div className={s.empty}>
                  <h2>No match this time.</h2>
                  <p>
                    Try another mood, a longer break, or any energy level. We
                    won’t invent an activity to fill the shelf.
                  </p>
                  <button onClick={() => go(0)}>Edit my choices</button>
                </div>
              )}
              <div className={s.grid}>
                {items.map((r, i) => (
                  <div key={r.id} className={s.card}>
                    <span>
                      0{i + 1} / {r.minutes} MIN · {r.place}
                    </span>
                    <h2>{r.title}</h2>
                    <p>{r.steps}</p>
                    <small>Bring {r.supplies.toLowerCase()}.</small>
                    <button
                      className={s.primary}
                      disabled={busy}
                      onClick={() => void request("answer", prefs, r.id)}
                    >
                      Pick this break ↗
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : receipt ? (
            <>
              <article className={s.receipt}>
                <div className={s.receiptTop}>
                  RESET / BREAK RECEIPT <span>{receipt.item.id}</span>
                </div>
                <h2>{receipt.item.title}</h2>
                <p className={s.lead}>
                  {receipt.item.minutes} minutes · {receipt.item.energy} energy
                  · {receipt.item.place}
                </p>
                <p className={s.label}>
                  {receipt.mode === "source"
                    ? "SOURCE DESCRIPTION"
                    : "MODEL ANSWER"}
                </p>
                <p>{receipt.answer}</p>
                {receipt.mode === "source" && (
                  <p className={s.note}>
                    The model’s wording did not exactly match the source. You’re
                    seeing the original description.
                  </p>
                )}
                <p>
                  <strong>What you’ll need</strong>
                  <br />
                  {receipt.item.supplies}
                </p>
                <Link
                  className={s.source}
                  href={"/reset/sources#" + receipt.item.id}
                >
                  Open this activity’s source ↗
                </Link>
                <details>
                  <summary>Follow the source to the answer</summary>
                  <p>
                    Imported record {receipt.item.id} was filtered by your
                    choices and ranked in Chroma. SmolLM2 received the selected
                    source paragraph.
                  </p>
                  <p>
                    Catalog version {receipt.version.slice(0, 12)} · model{" "}
                    {receipt.model}
                  </p>
                </details>
                <button
                  className={s.primary}
                  disabled={!ready || selectedSaved || !storageOK}
                  onClick={save}
                >
                  {selectedSaved
                    ? "Saved on this device ✓"
                    : "Save this break ♡"}
                </button>
                <p className={s.note}>
                  Saved breaks stay in this browser. Nothing is saved to an
                  account.
                </p>
              </article>
              <button onClick={() => go(4)}>← Back to my picks</button>
            </>
          ) : null}
          {busy && (
            <div role="status" className={s.loading}>
              <span aria-hidden="true">✳</span>
              <p>
                {stage < 4
                  ? "Finding your break ideas…"
                  : "Preparing your source-linked receipt…"}
              </p>
              <small>This can take a moment.</small>
            </div>
          )}
          {error && (
            <p role="alert" className={s.error}>
              {error}
            </p>
          )}
          {!storageOK && (
            <p role="status">
              Browser storage isn’t available. You can still explore breaks.
            </p>
          )}
        </div>
        <footer className={s.bottom}>
          <button
            disabled={busy}
            onClick={() => go(stage > 0 ? stage - 1 : -1)}
          >
            ← {stage < 1 ? "Start over" : "Back"}
          </button>
          {stage >= 0 && stage < 4 && !showSaved && (
            <button
              className={s.primary}
              disabled={busy}
              onClick={() =>
                stage === 3 ? void request("browse") : go(stage + 1)
              }
            >
              {stage === 3 ? "Find my picks" : "Continue"} →
            </button>
          )}
          {stage === -1 && !showSaved && (
            <button disabled={busy} onClick={() => go(0)}>
              Skip to quick choices →
            </button>
          )}
          {stage >= 4 && !showSaved && (
            <button disabled={busy} onClick={() => go(0)}>
              Change my choices
            </button>
          )}
        </footer>
      </div>
      <div className={s.links}>
        <Link href="/reset/sources">The activity catalog</Link>
        <Link href="/work/portfolio-assistant">About this project</Link>
        <span>Original demo suggestions, not verified local listings.</span>
      </div>
    </div>
  );
}
