"use client";

import { useState } from "react";
import { Figure } from "@/components/ai-stack/diagrams/kit";

type Step = {
  kind: "think" | "tool" | "error" | "ask" | "answer";
  label: string;
  /** What the model sent back on this call. */
  model: string;
  /** What the code did with it, and what came back. */
  result: string;
  /** Input tokens on this call: the whole history is resent every time. */
  input: number;
};

const GOAL = "The last deploy of the billing service failed. Find out why and open an issue for it.";
const BUDGET = 8;

// One real-shaped run. Every call resends the goal, the tool list and every
// earlier step, so the input grows; the log read is the big jump.
const STEPS: Step[] = [
  {
    kind: "tool",
    label: "list recent CI runs",
    model: 'get_ci_runs({ "service": "billing", "limit": 3 })',
    result: "run 8812 failed at step \"migrate\"; runs 8811 and 8810 passed.",
    input: 640,
  },
  {
    kind: "error",
    label: "read the log (fails)",
    model: 'read_log({ "run": 8812, "step": "migrate" })',
    result: "Error 503 from the CI API. The code does not crash: it hands the error back to the model as the observation.",
    input: 910,
  },
  {
    kind: "tool",
    label: "read the log (retry)",
    model: 'read_log({ "run": 8812, "step": "migrate", "tail": 80 })',
    result: 'ERROR: column "currency" of relation "invoices" already exists (migration 0042_add_currency).',
    input: 1180,
  },
  {
    kind: "tool",
    label: "search the code",
    model: 'search_code({ "query": "add_currency", "path": "migrations/" })',
    result: "Two files: 0041_add_currency.sql and 0042_add_currency.sql, both adding the same column.",
    input: 2460,
  },
  {
    kind: "ask",
    label: "ask before acting",
    model: 'create_issue({ "title": "Duplicate migration adds invoices.currency twice", "labels": ["bug", "deploy"] })',
    result: "create_issue changes something outside the agent, so the code pauses and shows a person the exact call. Approved.",
    input: 2790,
  },
  {
    kind: "answer",
    label: "answer and stop",
    model: "The deploy failed because migrations 0041 and 0042 both add invoices.currency. Issue #318 opened with the log line and both file names.",
    result: "No tool call in the reply, so the loop ends. Five steps used of a budget of eight.",
    input: 3020,
  },
];

const TONE: Record<Step["kind"], string> = { think: "bg-inset", tool: "bg-mist", error: "bg-sticky", ask: "bg-lavender", answer: "bg-sage" };

/**
 * The agent loop, one call at a time, on a real-shaped task: the model asks
 * for a tool, the code runs it and hands back the result, and the loop goes
 * round until the model answers without asking for anything. Watch the input
 * grow on every call, the failed tool call become an observation instead of a
 * crash, and the one action with outside effects wait for a person.
 */
export function AgentLoop() {
  const [at, setAt] = useState(0);
  const s = STEPS[at];
  const spent = STEPS.slice(0, at + 1).reduce((t, x) => t + x.input, 0);

  return (
    <Figure
      title="an agent, one step at a time"
      caption="Every step is a full model call with the whole history in it, so cost grows faster than the number of steps. The budget caps the steps; the approval gate stops the one action that changes something outside."
    >
      <p className="rounded-[0.875rem] bg-inset px-4 py-3 text-sm leading-relaxed">
        <span className="font-semibold">Goal:</span> {GOAL}
      </p>

      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)]">
        {/* The run so far, one button per call: pick a step to see it. Steps
            already run take their colour; the picked one is ringed. */}
        <ol className="space-y-1.5">
          {STEPS.map((x, i) => (
            <li key={x.label}>
              <button
                type="button"
                aria-pressed={i === at}
                onClick={() => setAt(i)}
                className={`flex min-h-11 w-full items-center gap-3 rounded-[0.75rem] px-3 py-2 text-left text-sm ${i <= at ? TONE[x.kind] : "bg-paper-white text-ink/75 ring-1 ring-border hover:bg-inset"} ${i === at ? "font-semibold ring-2 ring-ink" : ""}`}
              >
                <span className="font-mono text-xs">{i + 1}</span>
                <span className="min-w-0">{x.label}</span>
              </button>
            </li>
          ))}
        </ol>

        <div aria-live="polite" className="min-w-0 space-y-3">
          <div className={`rounded-[0.875rem] px-4 py-3 ${TONE[s.kind]}`}>
            <p className="text-xs font-semibold">The model replies</p>
            <p className="mt-1.5 font-mono text-[0.8125rem] leading-relaxed break-all sm:break-words">{s.model}</p>
          </div>
          <div className="rounded-[0.875rem] bg-inset px-4 py-3">
            <p className="text-xs font-semibold">{s.kind === "answer" ? "The loop" : "The code runs it, and hands back"}</p>
            <p className="mt-1.5 text-sm leading-relaxed">{s.result}</p>
          </div>
          <dl className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-[0.75rem] bg-inset px-2 py-2.5">
              <dt className="text-xs text-muted">step</dt>
              <dd className="font-mono text-base font-semibold">
                {at + 1} / {BUDGET}
              </dd>
            </div>
            <div className="rounded-[0.75rem] bg-inset px-2 py-2.5">
              <dt className="text-xs text-muted">input this call</dt>
              <dd className="font-mono text-base font-semibold">{s.input.toLocaleString("en-US")}</dd>
            </div>
            <div className="rounded-[0.75rem] bg-inset px-2 py-2.5">
              <dt className="text-xs text-muted">input so far</dt>
              <dd className="font-mono text-base font-semibold">{spent.toLocaleString("en-US")}</dd>
            </div>
          </dl>
        </div>
      </div>
    </Figure>
  );
}
