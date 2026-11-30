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
      <p className="max-w-[60ch] font-typed text-sm leading-relaxed">Work each one by hand with tiny numbers first, then in NumPy, then check it against a library. Each note says which chapters lean on it.</p>
      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {aiStack.maths.map((m, i) => {
          const used = aiStack.chapters.filter((ch) => (ch.maths as number[]).includes(m.n));
          return (
            <li key={m.n} className={`desk-object min-w-0 p-5 text-ink ${["bg-paper-white", "bg-mist", "bg-sage", "bg-pear", "bg-lavender", "bg-sticky"][i % 6]}`}>
              <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">
                {g.mathsNote} {m.n}
              </p>
              <p className="mt-1 font-aside text-lg font-light leading-snug">{m.title}</p>
              <span className="block max-w-full overflow-x-auto py-3">
                <Tex tex={m.formula} display />
              </span>
              <p className="font-typed text-xs leading-relaxed">{m.why}</p>
              {used.length ? (
                <p className="mt-2 font-typed text-xs">
                  {g.usedIn}:{" "}
                  {used.map((ch, k) => (
                    <span key={ch.n}>
                      {k ? ", " : ""}
                      <Link href={`/ai-stack?chapter=${ch.slug}`} className="underline underline-offset-4">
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
          <li key={a} className="font-typed text-[0.9375rem]">
            <span className="relative inline-block">
              {a}
              <span aria-hidden className="absolute inset-x-[-3%] top-[55%] h-[3px] -rotate-1 rounded-full bg-coral-mark" />
            </span>
          </li>
        ))}
      </ul>
      <div className="self-start" style={{ filter: "drop-shadow(0 14px 12px rgb(40 30 10 / 0.28))" }}>
        <p className="desk-curl -rotate-1 bg-sticky px-7 pt-6 pb-12 font-typed text-[0.9375rem] leading-relaxed text-ink">{c.edge}</p>
      </div>
    </div>
  );
}
