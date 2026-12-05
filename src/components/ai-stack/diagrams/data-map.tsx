"use client";

import { useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

type Store = { name: string; what: string; delete: string; risk: "direct" | "derived" | "outside" };

// Everywhere one chat message can end up in a typical retrieval assistant,
// and what a deletion request has to do in each place. "Derived" stores were
// built from the message; "outside" ones are not in your own database.
const STORES: Store[] = [
  { name: "messages table", what: "the message itself, with the user id", delete: "delete the row", risk: "direct" },
  { name: "memories", what: "\"phone ends in 4417\", extracted from it", delete: "delete memories whose source is this message", risk: "derived" },
  { name: "embeddings", what: "the vector made from the message or memory", delete: "delete the vectors with their rows", risk: "derived" },
  { name: "summaries", what: "a session summary that mentions it", delete: "rebuild the summary without it", risk: "derived" },
  { name: "cache", what: "an answer that quoted it", delete: "evict entries built from it", risk: "derived" },
  { name: "logs and traces", what: "the prompt that carried it", delete: "redact at write time; expire on a short retention", risk: "derived" },
  { name: "backups", what: "a copy inside the latest snapshot", delete: "record the deletion and reapply it after any restore; let old snapshots expire", risk: "outside" },
  { name: "model provider", what: "the request you sent, under their retention policy", delete: "choose zero or short retention up front; check their deletion terms", risk: "outside" },
  { name: "fine-tuning data", what: "an example built from it", delete: "remove it and exclude it from the next training run", risk: "derived" },
];

const TONE = { direct: "bg-sage", derived: "bg-sticky", outside: "bg-lavender" } as const;
const LEGEND = { direct: "obvious", derived: "built from it, easy to forget", outside: "outside your database" } as const;

/**
 * Where one message goes. A user writes their phone number in a chat; follow
 * it into every store a typical assistant keeps, then switch to the deletion
 * request to see what "forget this" has to reach. Most of the places are not
 * the messages table.
 */
export function DataMap() {
  const [mode, setMode] = useState<"where" | "delete">("where");

  return (
    <Figure
      title="one message, and everywhere it ends up"
      controls={
        <>
          <Choice on={mode === "where"} onClick={() => setMode("where")}>
            where it goes
          </Choice>
          <Choice on={mode === "delete"} onClick={() => setMode("delete")}>
            the user asks to delete it
          </Choice>
        </>
      }
      caption="Only one of these nine places is the obvious one. A deletion that stops at the messages table leaves the number in memories, vectors, summaries, caches and logs. Keeping a record of what was built from each message is what makes real deletion possible."
    >
      <p className="rounded-[0.875rem] bg-inset px-4 py-3 text-sm">
        <span className="font-semibold">The user writes:</span> &ldquo;Call me back on 98200 54417 when you can.&rdquo;
      </p>
      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {STORES.map((s) => (
          <li key={s.name} className={`rounded-[0.875rem] px-4 py-3 ${TONE[s.risk]}`}>
            <p className="text-sm font-semibold">{s.name}</p>
            <p className="mt-1 text-sm leading-snug">{mode === "where" ? s.what : s.delete}</p>
          </li>
        ))}
      </ul>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        {(Object.keys(LEGEND) as (keyof typeof LEGEND)[]).map((k) => (
          <li key={k} className="flex items-center gap-2">
            <span aria-hidden className={`size-3 rounded-sm ${TONE[k]}`} />
            {LEGEND[k]}
          </li>
        ))}
      </ul>
    </Figure>
  );
}
