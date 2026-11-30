import { aiStack } from "@/lib/ai-stack";
import { Tex } from "@/components/ai-stack/tex";

const c = aiStack.copy;
const PAPERS = ["bg-paper-white", "bg-mist", "bg-sage", "bg-pear", "bg-lavender", "bg-sticky"];

/** Which chapters lean on maths week n, read from the chapters themselves. */
export function chaptersUsing(n: number) {
  return aiStack.chapters.filter((ch) => (ch.maths as number[]).includes(n));
}

/**
 * The maths track as a pile of index cards, one per week, each carrying the
 * one formula the week is about (typeset on the server, so no script). A card
 * opens to say why it matters, what to practise and what to read. Real
 * `<details>`, so it works before JavaScript and with a keyboard.
 */
export function MathsTrack() {
  return (
    <section aria-labelledby="maths-title" className="px-4 py-16 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-6xl">
        <p className="font-label text-[0.8125rem] font-bold uppercase tracking-[0.14em]">{c.mathsLabel}</p>
        <h2 id="maths-title" className="mt-2 font-aside text-[clamp(2rem,4.8vw,3.5rem)] font-light leading-[1.05] tracking-[-0.03em] text-balance">
          {c.mathsTitle[0]} <em className="italic">{c.mathsTitle[1]}</em>
        </h2>
        <p className="mt-4 max-w-[60ch] font-typed text-[0.9375rem] leading-relaxed text-muted">{c.mathsHint}</p>

        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {aiStack.maths.map((m, i) => {
            const used = chaptersUsing(m.n);
            return (
              <li key={m.n} id={`maths-${m.n}`} className="min-w-0 scroll-mt-24">
                <details className={`desk-object group h-full min-w-0 text-ink ${PAPERS[i % PAPERS.length]}`}>
                  <summary className="flex min-w-0 cursor-pointer list-none flex-col gap-3 p-5 [&::-webkit-details-marker]:hidden">
                    <span className="flex items-baseline justify-between gap-3">
                      <span className="font-label text-xs font-bold uppercase tracking-[0.16em]">
                        {c.week} {m.n}
                      </span>
                      <span aria-hidden className="font-typed text-lg leading-none transition-transform group-open:rotate-45">
                        +
                      </span>
                    </span>
                    <span className="font-aside text-xl font-light leading-snug">{m.title}</span>
                    <span className="block max-w-full overflow-x-auto py-2 text-[1.05rem]">
                      <Tex tex={m.formula} display />
                    </span>
                  </summary>
                  <div className="space-y-3 border-t border-dashed border-ink/40 px-5 pt-4 pb-5 font-typed text-sm leading-relaxed">
                    <p>{m.why}</p>
                    <p>
                      <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.mathsPractice}: </span>
                      {m.practice}
                    </p>
                    <p>
                      <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.mathsResource}: </span>
                      {m.resource}
                    </p>
                    {used.length ? (
                      <p>
                        <span className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.14em]">{c.mathsUsedIn}: </span>
                        {used.map((ch, k) => (
                          <span key={ch.n}>
                            {k ? ", " : ""}
                            <a href={`/ai-stack?chapter=${ch.slug}#book`} className="underline underline-offset-4">
                              ch {ch.n}
                            </a>
                          </span>
                        ))}
                      </p>
                    ) : null}
                  </div>
                </details>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
