import Link from "next/link";
import { TONE_BG, type Tone } from "@/components/desk/tones";

export type FolderTab = { title: string; body: string; href: string };

const TONES: Tone[] = ["mist", "pear", "white", "sage", "lavender"];

/**
 * A list as stacked folder tabs (refs 92 to 94): each item a folder whose ear
 * sits a step further right, so the stack reads in order. Each folder is a
 * list item with one real link.
 */
export function FolderTabs({ items, more }: { items: FolderTab[]; more: string }) {
  const step = 100 / Math.max(items.length, 3);
  return (
    <ol className="mt-14">
      {items.map((item, i) => (
        <li
          key={item.href}
          className={`desk-slide group relative -mt-4 px-6 pt-6 pb-10 text-ink first:mt-0 sm:px-8 ${TONE_BG[TONES[i % TONES.length]]} shadow-[0_-10px_20px_-14px_rgb(40_30_10/0.45)] last:shadow-[0_-10px_20px_-14px_rgb(40_30_10/0.45),0_18px_30px_-18px_rgb(40_30_10/0.45)]`}
        >
          <span
            aria-hidden
            style={{ left: `${i * step}%`, width: `${Math.min(step - 2, 28)}%` }}
            className={`desk-tab-ear absolute -top-7 h-8 ${TONE_BG[TONES[i % TONES.length]]}`}
          />
          <span aria-hidden className="absolute -top-5 font-label text-xs font-bold tracking-[0.14em]" style={{ left: `calc(${i * step}% + 1.5rem)` }}>
            {String(i + 1).padStart(2, "0")}
          </span>
          <div className="flex items-baseline justify-between gap-6">
            <h3 className="font-aside text-[clamp(1.625rem,2.8vw,2.125rem)] font-light tracking-[-0.01em]">
              <Link href={item.href} className="after:absolute after:inset-0 focus-visible:outline-none">
                {item.title}
              </Link>
            </h3>
            <span aria-hidden className="hidden font-label text-xs font-bold uppercase tracking-[0.14em] group-hover:underline sm:inline">
              {more}
            </span>
          </div>
          <p className="mt-2 max-w-[62ch] text-[0.9375rem] leading-relaxed">{item.body}</p>
          <span aria-hidden className="pointer-events-none absolute inset-0 hidden outline-2 -outline-offset-4 outline-ink group-has-[a:focus-visible]:block" />
        </li>
      ))}
    </ol>
  );
}
