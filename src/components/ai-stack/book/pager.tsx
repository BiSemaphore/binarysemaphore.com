"use client";

import { createContext, useCallback, useContext, useEffect, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { aiStack } from "@/lib/ai-stack";
import { BookSearch } from "@/components/ai-stack/book/search";

const b = aiStack.copy.book;

/** How the pages are laid out on this screen, measured, never guessed. */
type Geo = {
  spread: boolean;
  /** Width and height of the text block on one page. */
  textW: number;
  textH: number;
  padX: number;
  padY: number;
  /** Paper size, and where the first sheet's top-left corner sits. */
  paperW: number;
  paperH: number;
  left: number;
  top: number;
};

type Heading = { id: string; text: string; page: number };
const BookContext = createContext<{ headings: Heading[]; goTo: (page: number) => void }>({ headings: [], goTo: () => {} });

/** The current chapter's sections and their pages, for a page that lists them. */
export function useBook() {
  return useContext(BookContext);
}

const SCALES = [0.9, 1, 1.12, 1.25];
const PLACE_KEY = "ai-stack:place";
const SCALE_KEY = "ai-stack:text-size";

function store(key: string, value?: string) {
  try {
    if (value === undefined) return window.localStorage.getItem(key);
    window.localStorage.setItem(key, value);
  } catch {}
  return null;
}

// The text size is a per-reader preference, read through an external store
// so the server render (the default size) and the client agree.
const scaleListeners = new Set<() => void>();
function readScale() {
  const raw = store(SCALE_KEY);
  const n = raw === null ? 1 : Number(raw);
  return n >= 0 && n < SCALES.length ? n : 1;
}
function subscribeScale(cb: () => void) {
  scaleListeners.add(cb);
  return () => {
    scaleListeners.delete(cb);
  };
}
function writeScale(n: number) {
  store(SCALE_KEY, String(n));
  scaleListeners.forEach((l) => l());
}

/**
 * Mark every occurrence of a searched word in the book and return the first
 * one, for the pager to turn to. Uses the CSS Custom Highlight API, which
 * paints ranges without touching the DOM, so the prose and its layout stay
 * exactly as they were; where the API is missing the page still turns.
 */
function markFinds(root: HTMLElement, term: string): Element | null {
  const needle = term.toLowerCase();
  if (needle.length < 2) return null;
  const walker = document.createTreeWalker(root.querySelector(".book-flow") ?? root, NodeFilter.SHOW_TEXT);
  const ranges: Range[] = [];
  let first: Element | null = null;
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent?.toLowerCase() ?? "";
    for (let i = text.indexOf(needle); i >= 0; i = text.indexOf(needle, i + needle.length)) {
      const r = document.createRange();
      r.setStart(node, i);
      r.setEnd(node, i + needle.length);
      ranges.push(r);
      first ??= node.parentElement;
    }
  }
  const css = globalThis.CSS as unknown as { highlights?: Map<string, unknown> };
  const H = (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  if (css?.highlights && H) {
    css.highlights.set("book-find", new H(...ranges));
    // The paint for those ranges. Installed from here because the CSS
    // pipeline does not parse ::highlight() yet, though every current
    // browser does; a constructed sheet is not an inline script.
    if (!document.adoptedStyleSheets.some((x) => (x as CSSStyleSheet & { bookFind?: true }).bookFind)) {
      const sheet = new CSSStyleSheet() as CSSStyleSheet & { bookFind?: true };
      sheet.replaceSync("::highlight(book-find){background-color:var(--marker);color:var(--ink)}");
      sheet.bookFind = true;
      document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    }
  }
  return first;
}

function measureGeo(area: HTMLElement): Geo {
  const W = area.clientWidth;
  const H = area.clientHeight;
  const spread = W >= 1024 && H >= 480;
  const outerX = spread ? 32 : 10;
  const short = H < 640;
  const outerY = spread && !short ? 18 : 8;
  const padX = spread ? 52 : 22;
  const padY = short ? 34 : spread ? 44 : 36;
  const paperH = H - outerY * 2;
  const maxPaper = 640;
  // Room either side of a spread for the previous and next buttons.
  const sideRoom = spread ? 80 : 0;
  const paperW = spread ? Math.min(maxPaper, Math.floor((W - outerX * 2 - sideRoom * 2) / 2)) : W - outerX * 2;
  const pages = spread ? 2 : 1;
  return {
    spread,
    textW: paperW - padX * 2,
    textH: paperH - padY * 2,
    padX,
    padY,
    paperW,
    paperH,
    left: Math.round((W - paperW * pages) / 2),
    top: outerY,
  };
}

/**
 * One section of the AI stack book (the front matter, or one chapter) as
 * pages on a single screen.
 *
 * Children are segments, in order: `<Leaf>` for a designed page (the cover,
 * a figure, the end of a chapter) and `<Flow>` for prose. A flow is laid out
 * in CSS columns exactly one text-block wide, so the browser does the
 * pagination; this component measures how many columns that made, lines the
 * segments up on a strip, and slides the strip a page (or a spread) at a time.
 *
 * Everything stays in the DOM in reading order, so a screen reader, find in
 * page and a search engine see the whole text. Moving focus onto a link on
 * another page turns to that page. Turns are instant with reduced motion.
 */
export function Pager({
  section,
  label,
  prevHref,
  nextHref,
  contents,
  children,
}: {
  /** "front", or a chapter slug: the key a position is remembered under. */
  section: string;
  /** The running head, and what "continue reading" will call this place. */
  label: string;
  prevHref: string | null;
  nextHref: string | null;
  /** The whole book's contents, server-rendered, for the drawer. */
  contents: React.ReactNode;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const areaRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [geo, setGeo] = useState<Geo | null>(null);
  const [total, setTotal] = useState(1);
  const [page, setPage] = useState(0);
  const scale = useSyncExternalStore(subscribeScale, readScale, () => 1);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const wanted = useRef<number | "end" | { frac: number } | null>(null);
  const live = useId();

  const perView = geo?.spread ? 2 : 1;
  const pitch = geo ? geo.textW + geo.padX * 2 : 0;
  const clamp = useCallback(
    (n: number, count = total, per = perView) => {
      const last = Math.max(0, count - 1);
      const c = Math.max(0, Math.min(last, n));
      return c - (c % per);
    },
    [total, perView],
  );

  // Where to open: ?find=words (from a search), ?page=N (1-based, "end" for
  // the last), else where this section was left, else the start.
  const find = useRef<string | null>(null);
  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    find.current = params.get("find");
    const p = params.get("page");
    if (p === "end") wanted.current = "end";
    else if (p && Number(p) > 0) wanted.current = Number(p) - 1;
    else {
      try {
        const place = JSON.parse(store(PLACE_KEY) ?? "null");
        if (place?.section === section && typeof place.page === "number") wanted.current = place.page;
      } catch {}
    }
  }, [section]);

  const measure = useCallback(() => {
    const area = areaRef.current;
    const strip = stripRef.current;
    if (!area || !strip) return;
    const g = measureGeo(area);
    const C = g.padX * 2;
    const P = g.textW + C;
    let offset = 0;
    for (const seg of Array.from(strip.children) as HTMLElement[]) {
      if (seg.dataset.leaf !== undefined) {
        // A spread is two pages wide on every screen: on a phone its left
        // half is one page and its right half the next.
        const span = Number(seg.dataset.span || 1);
        const lead = g.spread && span === 2 && offset % 2 === 1 ? 1 : 0;
        seg.style.width = `${span * g.textW + (span - 1) * C + C}px`;
        seg.style.height = `${g.paperH}px`;
        seg.style.marginTop = `${-g.padY}px`;
        seg.style.marginLeft = `${-g.padX + lead * P}px`;
        seg.style.marginRight = `${-g.padX}px`;
        seg.style.padding = `${g.padY}px ${g.padX}px`;
        seg.dataset.page = String(offset + lead);
        offset += lead + span;
        // Fit a designed page to this screen: measure its natural height and,
        // if it is taller than the page, scale it down evenly (never below
        // 70%, past which it scrolls inside itself instead).
        const inner = seg.firstElementChild as HTMLElement | null;
        if (inner) {
          inner.style.zoom = "1";
          inner.style.height = "auto";
          // The page's own scroll height, not just the inner box's: tilted
          // and lifted objects can reach past the box they sit in.
          const natural = Math.max(inner.scrollHeight, seg.scrollHeight - g.padY * 2);
          const z = natural > g.textH ? Math.max(0.7, g.textH / natural) : 1;
          inner.style.zoom = String(z);
          inner.style.height = `${g.textH / z}px`;
        }
      } else {
        seg.style.height = `${g.textH}px`;
        seg.style.columnWidth = `${g.textW}px`;
        seg.style.columnGap = `${C}px`;
        seg.style.width = `${g.textW}px`;
        const n = Math.max(1, Math.round((seg.scrollWidth + C) / P));
        seg.style.width = `${n * g.textW + (n - 1) * C}px`;
        seg.dataset.page = String(offset);
        offset += n;
      }
    }
    const count = Math.max(1, offset);
    const stripLeft = strip.getBoundingClientRect().left;
    setHeadings(
      (Array.from(strip.querySelectorAll(".book-flow h2[id]")) as HTMLElement[]).map((h) => ({
        id: h.id,
        text: h.textContent ?? "",
        page: Math.max(0, Math.floor((h.getBoundingClientRect().left - stripLeft + g.padX) / P)),
      })),
    );
    setGeo(g);
    setTotal(count);
    setPage((cur) => {
      const per = g.spread ? 2 : 1;
      const w = wanted.current;
      wanted.current = null;
      const n = w === "end" ? count - 1 : typeof w === "number" ? w : w ? Math.round(w.frac * count) : cur;
      const c = Math.max(0, Math.min(count - 1, n));
      return c - (c % per);
    });
    strip.dataset.ready = "";
    if (find.current) {
      const hit = markFinds(strip, find.current);
      if (hit) {
        const x = hit.getBoundingClientRect().left - strip.getBoundingClientRect().left + g.padX;
        const per = g.spread ? 2 : 1;
        const n = Math.max(0, Math.min(count - 1, Math.floor(x / P)));
        setPage(n - (n % per));
      }
    }
  }, []);

  useLayoutEffect(() => {
    measure();
    const ro = new ResizeObserver(() => measure());
    if (areaRef.current) ro.observe(areaRef.current);
    // Fonts change the height of everything. Some faces load only when first
    // used, after the page is ready, so re-measure whenever any finishes.
    const onFonts = () => measure();
    document.fonts?.ready.then(onFonts);
    document.fonts?.addEventListener("loadingdone", onFonts);
    // And once more after the page settles: the first pass can run before
    // every face and stylesheet has laid out, which shows up as a designed
    // page that fits on a second look but not on the first.
    const late = [
      setTimeout(measure, 250),
      setTimeout(() => {
        measure();
        // A search opens the book at its first hit once; after the page has
        // settled, resizing keeps the reader's own page instead.
        find.current = null;
      }, 1200),
    ];
    return () => {
      late.forEach(clearTimeout);
      ro.disconnect();
      document.fonts?.removeEventListener("loadingdone", onFonts);
    };
  }, [measure, scale]);

  // Changing the text size re-paginates; keep the reader at the same point
  // of the section rather than the same page number.
  const changeScale = (n: number) => {
    if (n < 0 || n >= SCALES.length) return;
    wanted.current = { frac: page / Math.max(1, total) };
    writeScale(n);
  };

  // Remember the place, and keep the URL pointing at it.
  useEffect(() => {
    if (!geo) return;
    store(PLACE_KEY, JSON.stringify({ section, page, label, at: Date.now() }));
    const url = new URL(window.location.href);
    url.searchParams.delete("find");
    if (page > 0) url.searchParams.set("page", String(page + 1));
    else url.searchParams.delete("page");
    window.history.replaceState(window.history.state, "", url);
  }, [page, section, label, geo]);

  const next = useCallback(() => {
    if (page + perView < total) setPage(clamp(page + perView));
    else if (nextHref) router.push(nextHref, { scroll: false });
  }, [page, perView, total, nextHref, router, clamp]);
  const prev = useCallback(() => {
    if (page > 0) setPage(clamp(page - perView));
    else if (prevHref) router.push(prevHref, { scroll: false });
  }, [page, perView, prevHref, router, clamp]);

  const goToElement = useCallback(
    (el: Element) => {
      const strip = stripRef.current;
      if (!strip || !geo) return;
      const x = el.getBoundingClientRect().left - strip.getBoundingClientRect().left + geo.padX;
      setPage(clamp(Math.floor(x / pitch)));
    },
    [geo, pitch, clamp],
  );

  // The left and right arrow keys turn the page while the book is on screen,
  // unless something focused already used the key (a tablist, a slider) or
  // the reader is typing. Every other key keeps scrolling the page.
  const inView = useRef(false);
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    const io = new IntersectionObserver(([e]) => (inView.current = e.intersectionRatio >= 0.5), { threshold: [0, 0.5, 1] });
    io.observe(area);
    return () => io.disconnect();
  }, []);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inView.current || e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable], dialog[open], [role=tablist]")) return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        e.preventDefault();
        (e.key === "ArrowRight" ? next : prev)();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  // Swipe on a touch screen. Vertical moves are left alone, so a page that
  // scrolls on a small phone still can.
  const touch = useRef<{ x: number; y: number } | null>(null);
  const onPointerDown = (e: React.PointerEvent) => {
    // A wide code block, formula or table scrolls sideways on its own.
    if (e.pointerType === "mouse" || (e.target as HTMLElement).closest("pre, table, .katex-display, input")) return;
    touch.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const s = touch.current;
    touch.current = null;
    if (!s) return;
    const dx = e.clientX - s.x;
    const dy = e.clientY - s.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) (dx < 0 ? next : prev)();
  };

  const first = page + 1;
  const lastShown = Math.min(total, page + perView);
  const pageLabel = lastShown > first ? `${b.pages} ${first} ${b.and} ${lastShown} ${b.of} ${total}` : `${b.page} ${first} ${b.of} ${total}`;
  const side =
    "absolute z-[2] flex size-12 items-center justify-center rounded-full border-2 border-ink bg-paper-white font-typed text-lg text-ink transition-colors hover:bg-marker disabled:cursor-not-allowed disabled:border-dashed disabled:text-muted disabled:hover:bg-paper-white";
  const tool = "inline-flex min-h-11 min-w-11 items-center justify-center font-label text-xs font-bold uppercase tracking-[0.14em] text-ink transition-colors hover:bg-sticky disabled:cursor-not-allowed disabled:text-muted disabled:hover:bg-transparent";

  return (
    <BookContext.Provider value={{ headings, goTo: (n) => setPage(clamp(n)) }}>
    <div>
      {/* Without JavaScript nothing measures the pages, so show the book as
          one long column instead of an empty desk. */}
      <noscript>
        <style>{".book-strip{opacity:1!important;position:static!important;flex-direction:column}.book-strip>*{width:auto!important;height:auto!important}"}</style>
      </noscript>
      <div ref={areaRef} onPointerDown={onPointerDown} onPointerUp={onPointerUp} className="relative h-[clamp(28rem,calc(100dvh-9rem),56rem)] touch-pan-y overflow-hidden">
        {geo
          ? Array.from({ length: perView }, (_, i) => (
              <div
                key={i}
                aria-hidden
                className="desk-object absolute bg-paper-white"
                style={{ left: geo.left + i * geo.paperW, top: geo.top, width: geo.paperW, height: geo.paperH }}
              >
                <span className={`absolute top-3 max-w-[70%] truncate font-typed text-[0.6875rem] text-muted ${i === 0 && geo.spread ? "left-5" : "right-5"}`}>
                  {i === 0 && geo.spread ? aiStack.copy.statement.replace(/,$/, "") : label}
                </span>
                {page + i < total ? (
                  <span className={`absolute bottom-3 font-typed text-[0.6875rem] text-muted ${i === 0 && geo.spread ? "left-5" : "right-5"}`}>{page + i + 1}</span>
                ) : null}
              </div>
            ))
          : null}
        {geo?.spread ? (
          <div
            aria-hidden
            className="pointer-events-none absolute z-[1] w-10 -translate-x-1/2 bg-[linear-gradient(90deg,transparent,rgb(40_30_10/0.09)_50%,transparent)]"
            style={{ left: geo.left + geo.paperW, top: geo.top, height: geo.paperH }}
          />
        ) : null}
        {geo?.spread ? (
          <>
            <button
              type="button"
              onClick={prev}
              disabled={page === 0 && !prevHref}
              aria-label={b.prev}
              className={side}
              style={{ left: geo.left - 64, top: geo.top + geo.paperH / 2 - 24 }}
            >
              <span aria-hidden>&larr;</span>
            </button>
            <button
              type="button"
              onClick={next}
              disabled={page + perView >= total && !nextHref}
              aria-label={b.next}
              className={side}
              style={{ left: geo.left + geo.paperW * perView + 16, top: geo.top + geo.paperH / 2 - 24 }}
            >
              <span aria-hidden>&rarr;</span>
            </button>
          </>
        ) : null}
        <div
          ref={viewRef}
          onScroll={(e) => {
            e.currentTarget.scrollLeft = 0;
            e.currentTarget.scrollTop = 0;
          }}
          className="absolute overflow-hidden"
          style={geo ? { left: geo.left, top: geo.top, width: geo.paperW * perView, height: geo.paperH } : { inset: 0 }}
        >
          <div
            ref={stripRef}
            onFocus={(e) => goToElement(e.target)}
            onClick={(e) => {
              // An in-page link (a heading anchor, "see the section above")
              // turns to the page the target is on instead of scrolling.
              const a = (e.target as HTMLElement).closest('a[href^="#"]');
              const el = a && document.getElementById(decodeURIComponent(a.getAttribute("href")!.slice(1)));
              if (el) {
                e.preventDefault();
                goToElement(el);
              }
            }}
            data-spread={geo?.spread ? "" : undefined}
            className="book-strip group/book absolute flex items-start text-ink"
            style={
              {
                left: geo?.padX ?? 0,
                top: geo?.padY ?? 0,
                columnGap: geo ? geo.padX * 2 : 0,
                translate: `${-page * pitch}px 0`,
                "--book-scale": SCALES[scale],
                "--gutter": `${geo ? geo.padX * 2 : 0}px`,
              } as React.CSSProperties
            }
          >
            {children}
          </div>
        </div>
      </div>

      {/* One bar under the book, centred on it: contents, where you are,
          the text size. Previous and next sit beside the pages on a wide
          screen and here, beside the page count, on a narrow one. */}
      <div className="mx-auto mt-2 flex max-w-3xl items-center justify-center gap-1 sm:gap-3">
        <button type="button" onClick={() => dialogRef.current?.showModal()} className={`${tool} gap-2 px-2`}>
          <svg aria-hidden viewBox="0 0 20 20" className="size-4">
            <path d="M3 5h14M3 10h14M3 15h9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <span className="hidden md:inline">{b.contents}</span>
          <span className="sr-only md:hidden">{b.contents}</span>
        </button>
        {geo?.spread ? null : (
          <button type="button" onClick={prev} disabled={page === 0 && !prevHref} className={tool} aria-label={b.prev}>
            <span aria-hidden>&larr;</span>
          </button>
        )}
        <label className="flex min-w-0 flex-1 items-center gap-3 sm:max-w-xs">
          <span className="sr-only">{b.page}</span>
          <input
            type="range"
            min={0}
            max={Math.max(0, total - 1)}
            step={perView}
            value={page}
            onChange={(e) => setPage(clamp(Number(e.target.value)))}
            aria-valuetext={pageLabel}
            className="book-range min-w-0 flex-1 accent-[var(--ink)]"
          />
        </label>
        <p id={live} aria-live="polite" className="shrink-0 font-typed text-xs text-muted">
          {pageLabel.replace(`${b.pages} `, "").replace(`${b.page} `, "")}
        </p>
        {geo?.spread ? null : (
          <button type="button" onClick={next} disabled={page + perView >= total && !nextHref} className={tool} aria-label={b.next}>
            <span aria-hidden>&rarr;</span>
          </button>
        )}
        <div className="flex items-center" role="group" aria-label={b.textSize}>
          <button type="button" onClick={() => changeScale(scale - 1)} disabled={scale === 0} className={tool} aria-label={b.smaller}>
            A<span aria-hidden className="text-[0.6rem]">-</span>
          </button>
          <button type="button" onClick={() => changeScale(scale + 1)} disabled={scale === SCALES.length - 1} className={`${tool} text-sm`} aria-label={b.larger}>
            A<span aria-hidden>+</span>
          </button>
        </div>
      </div>

      <dialog
        ref={dialogRef}
        aria-label={b.contents}
        onClick={(e) => {
          if (e.target === e.currentTarget) e.currentTarget.close();
        }}
        className="m-0 h-dvh max-h-none w-[min(26rem,100vw)] max-w-none bg-paper-white p-0 text-ink backdrop:bg-ink/30"
      >
        <div className="flex h-full flex-col">
          <div className="flex h-12 shrink-0 items-center justify-between border-b border-ink/10 px-4">
            <p className="font-label text-xs font-bold uppercase tracking-[0.16em]">{b.contents}</p>
            <button type="button" onClick={() => dialogRef.current?.close()} className={tool} aria-label={b.close}>
              <svg aria-hidden viewBox="0 0 20 20" className="size-4">
                <path d="M5 5l10 10M15 5L5 15" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            <BookSearch />
            {headings.length ? (
              <nav aria-label={b.inThis} className="mb-8">
                <p className="font-label text-[0.6875rem] font-bold uppercase tracking-[0.16em]">{b.inThis}</p>
                <ol className="mt-2 border-l-2 border-coral-mark">
                  {headings.map((h) => (
                    <li key={h.id}>
                      <button
                        type="button"
                        onClick={() => {
                          dialogRef.current?.close();
                          setPage(clamp(h.page));
                        }}
                        className="flex min-h-9 w-full items-baseline justify-between gap-3 py-1 pl-3 text-left font-typed text-[0.8125rem] leading-snug hover:bg-sticky"
                      >
                        <span>{h.text}</span>
                        <span className="shrink-0 tabular-nums text-muted">{h.page + 1}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              </nav>
            ) : null}
            {contents}
          </div>
        </div>
      </dialog>
    </div>
    </BookContext.Provider>
  );
}

/** A designed page: the cover, a figure, the end of a chapter. `span` 2
 *  makes it a whole spread on a wide screen. */
export function Leaf({ span = 1, className = "", label, children }: { span?: 1 | 2; className?: string; label?: string; children: React.ReactNode }) {
  return (
    <section data-leaf="" data-span={span} aria-label={label} className={`book-leaf ${className}`}>
      <div className="flex flex-col [&>*]:shrink-0">{children}</div>
    </section>
  );
}

/** Prose that flows across as many pages as it needs. */
export function Flow({ children }: { children: React.ReactNode }) {
  return <div className="book-flow">{children}</div>;
}
