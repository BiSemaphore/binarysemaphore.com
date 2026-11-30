import { aiStack } from "@/lib/ai-stack";
import { HandLoop } from "@/components/desk/hand-loop";
import { countWord } from "@/components/desk/words";
import { Leaf } from "@/components/ai-stack/book/pager";
import { Contents } from "@/components/ai-stack/book/contents";
import { ContinueReading } from "@/components/ai-stack/book/continue";

const c = aiStack.copy;
const b = c.book;

/**
 * The book closed on its first spread: a cover, and the contents facing it.
 * Turning the page opens chapter one; any title opens that chapter.
 */
export function BookFront({ written }: { written: Set<string> }) {
  return (
    <>
      <Leaf label={b.cover} className="bg-mist">
        <div className="flex h-full flex-col">
          <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">{b.label}</p>
          <h3 className="mt-6 font-aside text-[clamp(2.5rem,6vh,4rem)] font-light leading-[1.02] tracking-[-0.03em] text-balance">
            {c.statement} <em className="italic">{b.subtitle}</em>
          </h3>
          <p className="mt-6 font-aside text-[1.25rem] font-light leading-snug">
            <HandLoop>{countWord(aiStack.chapters.length)}</HandLoop> chapters in three books, {countWord(written.size)} written so far.
          </p>
          <p className="mt-6 max-w-[44ch] font-typed text-xs leading-relaxed">{b.keys}</p>
          <div className="mt-auto">
            <ContinueReading />
          </div>
        </div>
      </Leaf>
      <Leaf label={b.contents}>
        <p className="mb-4 font-label text-xs font-bold uppercase tracking-[0.16em]">{b.contents}</p>
        <Contents current="front" written={written} />
      </Leaf>
    </>
  );
}
