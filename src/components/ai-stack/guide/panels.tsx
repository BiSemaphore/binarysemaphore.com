import Link from "next/link";
import { aiStack } from "@/lib/ai-stack";
import { Tex } from "@/components/ai-stack/tex";

const c = aiStack.copy;
const g = c.guide;

/** The maths behind the chapters: one formula per note, typeset on the
 *  server, each pointing at the chapters that use it. */
export function MathsPanel() {
  return (
    <div>
      <p className="max-w-[60ch] text-[1rem] leading-relaxed text-muted">{g.mathsIntro}</p>
      <ol className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {aiStack.maths.map((m, i) => {
          const used = aiStack.chapters.filter((ch) => (ch.maths as number[]).includes(m.n));
          return (
            <li key={m.n} className={`min-w-0 rounded-app p-6 text-ink ${["bg-inset", "bg-mist", "bg-sage", "bg-pear", "bg-lavender", "bg-sticky"][i % 6]}`}>
              <p className="font-mono text-xs">
                {g.mathsNote} {m.n}
              </p>
              <p className="mt-2 font-punch text-lg font-extrabold leading-snug tracking-[-0.02em]">{m.title}</p>
              <span className="block max-w-full overflow-x-auto py-3">
                <Tex tex={m.formula} display />
              </span>
              <p className="text-sm leading-relaxed">{m.why}</p>
              {used.length ? (
                <p className="mt-2 text-sm">
                  {g.usedIn}:{" "}
                  {used.map((ch, k) => (
                    <span key={ch.n}>
                      {k ? ", " : ""}
                      <Link href={`/ai-stack?chapter=${ch.slug}`} className="font-semibold underline underline-offset-4">
                        {g.chapter} {ch.n}
                      </Link>
                    </span>
                  ))}
                </p>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** What to leave alone at first, struck out, and the one thing to keep. */
export function TrapsPanel() {
  return (
    <div className="grid gap-10 md:grid-cols-2">
      <ul className="space-y-3">
        {aiStack.avoid.map((a) => (
          <li key={a} className="text-[1.0625rem] leading-relaxed">
            {/* A real line-through, so the strike follows the text when it wraps. */}
            <span className="line-through decoration-coral-mark decoration-[3px]">{a}</span>
          </li>
        ))}
      </ul>
      {/* The one thing to keep, said in the serif voice on one soft block. */}
      <p className="self-start soft-raised rounded-app bg-sticky p-7 font-punch text-[1.375rem] font-light leading-snug tracking-[-0.02em] text-ink sm:p-9">{c.edge}</p>
    </div>
  );
}
