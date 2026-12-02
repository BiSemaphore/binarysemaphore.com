"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

type User = {
  id: string;
  name: string;
  said: string[];
  kept: { kind: "semantic" | "procedural" | "episodic"; text: string }[];
  next: string;
  used: string[];
};

// Two users, same assistant. What each said, what was kept, and what comes
// back in their next session. Nothing crosses from one column to the other.
const USERS: User[] = [
  {
    id: "u_41",
    name: "Asha",
    said: ["I'm vegetarian, by the way.", "Keep answers short, I read on my phone.", "Thanks, the paneer recipe was great."],
    kept: [
      { kind: "semantic", text: "vegetarian" },
      { kind: "procedural", text: "prefers short answers" },
      { kind: "episodic", text: "liked the paneer recipe" },
    ],
    next: "What should I cook tonight?",
    used: ["vegetarian", "prefers short answers", "liked the paneer recipe"],
  },
  {
    id: "u_77",
    name: "Ravi",
    said: ["I live in Pune.", "Actually, I moved to Bengaluru last month.", "Explain things step by step please."],
    kept: [
      { kind: "semantic", text: "lives in Bengaluru" },
      { kind: "procedural", text: "wants step-by-step answers" },
    ],
    next: "Any good weekend trips near me?",
    used: ["lives in Bengaluru", "wants step-by-step answers"],
  },
];

const STAGES = [
  { label: "the conversation", note: "Everything the user said this session. Most of it is not worth keeping." },
  { label: "extracted", note: "A model picks out the few lasting facts, typed as semantic (facts), procedural (how they like things) or episodic (what happened). A newer fact replaces an older one on the same subject." },
  { label: "stored, per user", note: "Each memory is a row with the user's id. The database enforces that a query only ever sees its own user's rows." },
  { label: "next session", note: "Before answering, the relevant memories come back into the prompt, labelled as things the assistant knows about this user." },
];

const TONE = { semantic: "bg-mist", procedural: "bg-lavender", episodic: "bg-sage" } as const;

/**
 * Memory, start to finish, for two users side by side: what they said, what
 * was extracted, how it is stored under their own id, and what comes back in
 * their next session. Step through the stages; switch users to see that the
 * columns never mix.
 */
export function MemoryLifecycle() {
  const [u, setU] = useState(0);
  const [at, setAt] = useState(0);
  const user = USERS[u];

  return (
    <Figure
      title="how a conversation becomes memory"
      controls={
        <>
          {USERS.map((x, i) => (
            <Choice key={x.id} on={i === u} onClick={() => setU(i)}>
              {x.name}
            </Choice>
          ))}
          <span aria-hidden className="mx-1 self-center font-typed text-xs">·</span>
          {STAGES.map((s, i) => (
            <Choice key={s.label} on={i === at} onClick={() => setAt(i)}>
              {i + 1}. {s.label}
            </Choice>
          ))}
        </>
      }
      caption="Two users, one assistant. Asha's memories never reach Ravi's prompt, and Ravi's move to Bengaluru replaces Pune instead of sitting next to it."
    >
      {/* All four stages side by side from sm up; on a phone, only the one
          picked, so the button visibly changes what is shown. */}
      <ol className="grid gap-3 sm:grid-cols-4">
        <li className={`p-3 ${at === 0 ? "outline-2 outline outline-ink" : "max-sm:hidden"} bg-paper`}>
          <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">1. {STAGES[0].label}</p>
          <ul className="mt-2 space-y-1.5 font-typed text-xs leading-snug">
            {user.said.map((s) => (
              <li key={s}>&ldquo;{s}&rdquo;</li>
            ))}
          </ul>
        </li>
        <li className={`p-3 ${at === 1 ? "outline-2 outline outline-ink" : "max-sm:hidden"} bg-paper`}>
          <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">2. {STAGES[1].label}</p>
          <ul className="mt-2 space-y-1.5">
            {user.kept.map((k) => (
              <li key={k.text} className={`px-2 py-1 font-typed text-xs leading-snug ${TONE[k.kind]}`}>
                <span className="block text-[0.625rem] uppercase tracking-[0.1em]">{k.kind}</span>
                {k.text}
              </li>
            ))}
          </ul>
        </li>
        <li className={`p-3 ${at === 2 ? "outline-2 outline outline-ink" : "max-sm:hidden"} bg-paper`}>
          <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">3. {STAGES[2].label}</p>
          <div className="mt-2 overflow-x-auto">
            <table className="w-full font-typed text-[0.6875rem] leading-snug">
              <tbody>
                {USERS.flatMap((x, i) =>
                  x.kept.map((k) => (
                    <tr key={x.id + k.text} className={i === u ? "" : "text-ink/75 line-through decoration-ink/40"}>
                      <td className="pr-2 align-top whitespace-nowrap">{x.id}</td>
                      <td className="align-top">
                        {k.text}
                        {i === u ? null : <span className="sr-only"> (not visible to {user.name})</span>}
                      </td>
                    </tr>
                  )),
                )}
              </tbody>
            </table>
          </div>
          <p className="mt-2 font-typed text-[0.625rem]">struck-out rows: invisible to {user.name}</p>
        </li>
        <li className={`p-3 ${at === 3 ? "outline-2 outline outline-ink" : "max-sm:hidden"} bg-paper`}>
          <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">4. {STAGES[3].label}</p>
          <p className="mt-2 font-typed text-xs leading-snug">&ldquo;{user.next}&rdquo;</p>
          <p className="mt-2 font-typed text-[0.6875rem] leading-snug">prompt gets:</p>
          <ul className="mt-1 space-y-1">
            {user.used.map((x) => (
              <li key={x} className="bg-marker px-2 py-0.5 font-typed text-[0.6875rem]">
                {x}
              </li>
            ))}
          </ul>
        </li>
      </ol>
      <p aria-live="polite" className="mt-4 bg-sticky px-4 py-3 font-typed text-sm leading-relaxed">
        <strong className="font-bold">
          {at + 1}. {STAGES[at].label}:
        </strong>{" "}
        {STAGES[at].note}
      </p>
    </Figure>
  );
}
