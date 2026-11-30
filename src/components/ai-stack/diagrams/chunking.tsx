"use client";

import { useMemo, useState } from "react";
import { Choice, Figure } from "@/components/ai-stack/diagrams/kit";

// A short policy document: two headings and the sentences under them.
const DOC: { heading: string; sentences: string[] }[] = [
  {
    heading: "Refunds",
    sentences: ["Items damaged in transit can be returned within 30 days.", "We refund the full price, including delivery.", "Refunds reach your card in five working days."],
  },
  {
    heading: "Returns",
    sentences: ["Pack the item in its original box if you still have it.", "Print the label from your order page.", "Drop it at any post office."],
  },
];

type Word = { w: string; heading?: boolean; end: boolean; section: number };

const WORDS: Word[] = DOC.flatMap((sec, s) => [
  ...sec.heading.split(" ").map((w) => ({ w, heading: true, end: true, section: s })),
  ...sec.sentences.flatMap((t) => t.split(" ").map((w, i, a) => ({ w, end: i === a.length - 1, section: s }))),
]);

const STRATEGIES = {
  fixed: { label: "fixed size", note: "Every 14 words, wherever that falls. Simple, and it cuts sentences in half." },
  overlap: { label: "with overlap", note: "14 words, each chunk repeating the last 4 of the one before, so an idea cut at a boundary is whole in one of them." },
  heading: { label: "by heading", note: "One chunk per section, each starting with its heading, so it makes sense on its own and never breaks a sentence." },
} as const;

type Key = keyof typeof STRATEGIES;
const TONES = ["bg-mist", "bg-sage", "bg-lavender", "bg-pear", "bg-sticky"];

/** Which chunks each word belongs to, for one strategy. */
function chunksFor(k: Key): number[][] {
  const out: number[][] = WORDS.map(() => []);
  if (k === "heading") {
    WORDS.forEach((w, i) => out[i].push(w.section));
    return out;
  }
  const size = 14;
  const step = k === "overlap" ? 10 : 14;
  for (let c = 0, start = 0; start < WORDS.length; c++, start += step) {
    for (let i = start; i < Math.min(WORDS.length, start + size); i++) out[i].push(c);
  }
  return out;
}

/**
 * The same document cut three ways. Each colour is one chunk; a coral bar is
 * a chunk boundary that lands in the middle of a sentence, and an underline
 * marks words that belong to two chunks.
 */
export function Chunking() {
  const [k, setK] = useState<Key>("fixed");
  const chunks = useMemo(() => chunksFor(k), [k]);
  const count = new Set(chunks.flat()).size;
  const cuts = WORDS.filter((w, i) => {
    const next = chunks[i + 1];
    if (!next) return false;
    const leaving = chunks[i].some((c) => !next.includes(c));
    return leaving && !w.end;
  }).length;

  return (
    <Figure
      title="cutting a document into chunks"
      controls={(Object.keys(STRATEGIES) as Key[]).map((x) => (
        <Choice key={x} on={x === k} onClick={() => setK(x)}>
          {STRATEGIES[x].label}
        </Choice>
      ))}
      caption={STRATEGIES[k].note}
    >
      <p className="font-typed text-[0.9375rem] leading-[2.4]" aria-label={`${count} chunks, ${cuts} cut mid-sentence`}>
        {WORDS.map((w, i) => {
          const cs = chunks[i];
          const next = chunks[i + 1];
          const midCut = next && cs.some((c) => !next.includes(c)) && !w.end;
          const breakBefore = w.heading && (i === 0 || !WORDS[i - 1].heading);
          return (
            <span key={i}>
              {breakBefore && i > 0 ? <br /> : null}
              <span className={`px-[3px] py-1 ${TONES[cs[cs.length - 1] % TONES.length]} ${cs.length > 1 ? "underline decoration-ink decoration-2 underline-offset-4" : ""} ${w.heading ? "font-bold" : ""}`}>{w.w}</span>
              {midCut ? <span aria-hidden className="mx-0.5 inline-block h-6 w-[3px] translate-y-1.5 bg-coral-mark" /> : " "}
            </span>
          );
        })}
      </p>
      <p className="mt-3 font-typed text-xs" aria-live="polite">
        {count} chunks · {cuts === 0 ? "no sentence cut" : `${cuts} cut${cuts === 1 ? "" : "s"} in the middle of a sentence`}
      </p>
    </Figure>
  );
}
