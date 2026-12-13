"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { aiStack } from "@/lib/ai-stack";
import { buildGuideTree, type TreeKind, type TreeNode } from "@/lib/guide-tree";
import type { Section } from "@/lib/chapter-sections";
import { CheckIcon } from "@/components/icons";
import { useReadSections } from "@/components/ai-stack/progress";
import { useGuideFolding } from "@/components/ai-stack/guide/folding";
import { Mark, Toggle } from "@/components/ai-stack/guide/contents-tree";

const g = aiStack.copy.guide;
const t = g.map;

// The map's grid. Each depth is a column with a fixed width, so a branch can
// leave from the box's right edge without measuring any text: the guide,
// then the parts, the chapters, and the sections as plain labels. A folded
// row takes its own height; an open one sits midway between its first and
// last child, the classic tidy tree. Labels are clamped to the lines their
// row has room for, so a long title can never spill into the next row (the
// full text is still the link's name).
//
// A phone gets a narrower grid: smaller boxes and wrapping section labels,
// so a chapter and its sections fit on one screen side by side.
type Grid = {
  colX: Record<TreeKind, number>;
  boxW: Record<Exclude<TreeKind, "section">, number>;
  rowH: Record<TreeKind, number>;
  width: number;
  label: number;
};
const WIDE: Grid = {
  colX: { guide: 0, part: 216, chapter: 448, section: 728 },
  boxW: { guide: 160, part: 176, chapter: 224 },
  rowH: { guide: 72, part: 76, chapter: 64, section: 52 },
  // The section column starts its text about 64px in (mark, number, gaps).
  width: 1120,
  label: 320,
};
const NARROW: Grid = {
  // The section column starts past the chapter's +/- tap area (296 + 150 -
  // 10 + 44 = 480), so the two never overlap.
  colX: { guide: 0, part: 136, chapter: 296, section: 488 },
  boxW: { guide: 112, part: 132, chapter: 150 },
  rowH: { guide: 96, part: 96, chapter: 84, section: 64 },
  width: 676,
  label: 150,
};
const PAD = 12;
const PART_TONE = ["bg-mist", "bg-sage", "bg-lavender", "bg-pear"];

const narrowQuery = "(max-width: 639px)";
function subscribeWidth(onChange: () => void) {
  const mq = window.matchMedia(narrowQuery);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}
function useGrid(): Grid {
  return useSyncExternalStore(subscribeWidth, () => (window.matchMedia(narrowQuery).matches ? NARROW : WIDE), () => WIDE);
}

type Placed = { node: TreeNode; x: number; y: number; open: boolean; parent?: Placed; part: number };

/** Every visible node with its place, parents before children (the tab order). */
function layout(root: TreeNode, isOpen: (n: TreeNode) => boolean, grid: Grid) {
  const out: Placed[] = [];
  let cursor = PAD;
  const place = (node: TreeNode, parent: Placed | undefined, part: number): Placed => {
    const open = node.children.length > 0 && isOpen(node);
    const p: Placed = { node, x: grid.colX[node.kind], y: 0, open, parent, part };
    out.push(p);
    if (open) {
      const kids = node.children.map((c, i) => place(c, p, node.kind === "guide" ? i : part));
      p.y = (kids[0].y + kids[kids.length - 1].y) / 2;
    } else {
      p.y = cursor + grid.rowH[node.kind] / 2;
      cursor += grid.rowH[node.kind];
    }
    return p;
  };
  place(root, undefined, 0);
  return { placed: out, height: cursor + PAD };
}

// ------------------------------------------------------------- motion

/** A node as drawn this frame: where it is, how visible, and whether it is leaving. */
type Frame = { p: Placed; x: number; y: number; o: number; leaving: boolean };
const DURATION = 320;
const ease = (k: number) => 1 - (1 - k) ** 3;

/**
 * Opening and folding as motion (tree ref 04): new children grow out of the
 * node that opened, gliding from its place to theirs as they fade in; folded
 * children slide back into it and fade out; everything else moves to its new
 * row instead of jumping. Positions come from the layout, so this only
 * interpolates between two layouts, frame by frame, moving transform and
 * opacity alone. With reduced motion the map changes at once.
 *
 * Returns null when nothing is moving, and the frames to draw while it is.
 */
function useMotion(placed: Placed[], grid: Grid) {
  const [frames, setFrames] = useState<Frame[] | null>(null);
  // What is on screen right now, so a fold in the middle of an opening
  // continues from where things are rather than jumping.
  const shown = useRef(new Map<string, Frame>());

  useEffect(() => {
    const before = shown.current;
    const target = new Map(placed.map((p) => [p.node.id, { p, x: p.x, y: p.y, o: 1, leaving: false }]));
    // Settling at once still has to drop any frames left by a motion this
    // change interrupted, or the map would freeze on them. The reset waits a
    // frame so the effect never sets state synchronously.
    const settle = () => {
      shown.current = target;
      const raf = requestAnimationFrame(() => setFrames(null));
      return () => cancelAnimationFrame(raf);
    };
    if (before.size === 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return settle();
    // The nearest ancestor drawn in a frame set: where a node grows from, or
    // folds back into.
    // Children grow out of (and fold back into) the +/- on its right edge,
    // where their branches leave.
    const anchor = (p: Placed | undefined, set: Map<string, Frame>) => {
      while (p && !set.has(p.node.id)) p = p.parent;
      const f = p && set.get(p.node.id);
      if (!f) return undefined;
      const kind = f.p.node.kind;
      return { x: kind === "section" ? f.x : f.x + grid.boxW[kind] + 10, y: f.y };
    };
    const tracks: { from: Frame; to: Frame }[] = [];
    for (const [id, to] of target) {
      const was = before.get(id);
      // Already on screen (even halfway out): carry on from there. New: grow
      // out of the nearest ancestor that was drawn.
      const from = was ? { ...was, leaving: false } : { ...to, ...pick(anchor(to.p.parent, before) ?? to), o: 0 };
      tracks.push({ from, to });
    }
    for (const [id, from] of before) {
      if (target.has(id) || from.o === 0) continue;
      tracks.push({ from, to: { ...from, ...pick(anchor(from.p.parent, target) ?? from), o: 0, leaving: true } });
    }
    if (tracks.every(({ from, to }) => from.x === to.x && from.y === to.y && from.o === to.o)) return settle();

    let raf = 0;
    const start = performance.now();
    const step = (now: number) => {
      const k = ease(Math.min(1, (now - start) / DURATION));
      const next = tracks.map(({ from, to }) => ({
        p: to.p,
        x: from.x + (to.x - from.x) * k,
        y: from.y + (to.y - from.y) * k,
        o: from.o + (to.o - from.o) * k,
        leaving: to.leaving,
      }));
      shown.current = new Map(next.map((f) => [f.p.node.id, f]));
      if (k < 1) {
        setFrames(next);
        raf = requestAnimationFrame(step);
      } else {
        shown.current = target;
        setFrames(null);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [placed, grid]);

  return frames;
}
const pick = (f: { x: number; y: number }) => ({ x: f.x, y: f.y });

// A branch: out of the parent's toggle, into the child's left edge.
function branch(from: { x: number; y: number }, fromKind: TreeKind, to: { x: number; y: number }, grid: Grid) {
  const x1 = from.x + grid.boxW[fromKind as keyof Grid["boxW"]] + 10;
  const x2 = to.x;
  const mx = (x1 + x2) / 2;
  return `M${x1} ${from.y} C${mx} ${from.y} ${mx} ${to.y} ${x2} ${to.y}`;
}

/**
 * The contents as a map (tree refs 02, 04, 06): the same tree as the Tree
 * view, drawn left to right with curved branches. Every part starts open, so
 * the whole guide is on one screen, and the reader's own chapter is open to
 * its sections; the branches down to their place are drawn in full ink and
 * the rest faded, so the eye finds "you are here" by following one line.
 *
 * A part opens and folds with a click anywhere on it; a chapter has its own
 * +/- where its branches leave, and its title goes to the chapter. When the
 * map is wider than the screen it scrolls sideways in its own frame (never
 * the page); on a phone with a place it starts at the chapters, with the
 * parts a swipe away.
 */
export function ContentsMap({ contents, openAll }: { contents: Record<string, Section[]>; openAll: boolean | null }) {
  const tree = useMemo(() => buildGuideTree(contents), [contents]);
  const read = useReadSections();
  const fold = useGuideFolding(tree, openAll, (n, onPath) => n.kind !== "chapter" || onPath);
  const grid = useGrid();
  const { placed: fresh, height } = layout(tree, fold.isOpen, grid);
  // The layout is recomputed on every render; keep the same array while the
  // positions are the same, so the motion only runs when something moved.
  const signature = fresh.map((p) => `${p.node.id}@${p.x},${p.y},${p.open}`).join("|");
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const placed = useMemo(() => fresh, [signature]);
  const frames = useMotion(placed, grid);
  const drawn: Frame[] = frames ?? placed.map((p) => ({ p, x: p.x, y: p.y, o: 1, leaving: false }));
  const at = new Map(drawn.map((f) => [f.p.node.id, f]));
  const tallest = Math.max(height, ...drawn.map((f) => f.y + 48));
  const frame = useRef<HTMLDivElement>(null);

  // On a phone with a place to show, start at the chapters: their own
  // chapter and its siblings on the left, its sections beside them. With no
  // place yet the map starts at the guide, so a first visit sees the parts.
  useEffect(() => {
    const el = frame.current;
    if (!el || grid !== NARROW || !fold.hereId || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = grid.colX.chapter - 12;
  }, [fold.hereId, grid]);

  return (
    <nav aria-label={t.label}>
      <p className="max-w-[60ch] text-[0.9375rem] leading-relaxed text-muted">{t.hint}</p>
      {/* Shown wherever the map is wider than its frame. */}
      <p className="mt-2 text-sm text-subtle min-[1216px]:hidden">{t.swipe}</p>
      <div ref={frame} className="-mx-4 mt-6 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="relative" style={{ width: grid.width, height: tallest }}>
          <svg aria-hidden width={grid.width} height={tallest} className="absolute inset-0 text-ink">
            {drawn
              .filter((f) => f.p.parent)
              .map((f) => {
                const parent = f.p.parent!;
                const lit = !!fold.hereId && !f.leaving && fold.onPath.has(f.p.node.id);
                return (
                  <path
                    key={f.p.node.id}
                    d={branch(at.get(parent.node.id) ?? parent, parent.node.kind, f, grid)}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity={(lit ? 1 : 0.5) * f.o}
                    strokeWidth={lit ? 2 : 1.25}
                  />
                );
              })}
          </svg>
          {drawn.map((f) => (
            <MapNode key={f.p.node.id} f={f} grid={grid} fold={fold} read={read} />
          ))}
        </div>
      </div>
    </nav>
  );
}

function MapNode({ f, grid, fold, read }: { f: Frame; grid: Grid; fold: ReturnType<typeof useGuideFolding>; read: Record<string, Set<string>> }) {
  const narrow = grid === NARROW;
  const { p } = f;
  const { node } = p;
  const here = node.id === fold.hereId;
  // Placed by transform, so motion never triggers layout. A node on its way
  // out, or still fading in, cannot be clicked or focused: a half-visible
  // node can sit over the +/- that is being pressed again.
  const style = { transform: `translate(${f.x}px, ${f.y}px)`, opacity: f.o };
  const place = "absolute top-0 left-0 -translate-y-1/2";
  const inert = f.leaving || f.o < 1 || undefined;

  if (node.kind === "section") {
    const [slug, section] = node.id.split("#");
    const isRead = read[slug]?.has(section);
    return (
      <Link
        href={node.href!}
        inert={inert}
        data-here={here || undefined}
        aria-current={here ? "location" : undefined}
        style={style}
        className={`${place} flex min-h-11 items-center gap-2.5 rounded-[0.5rem] pr-2 text-foreground hover:underline ${narrow ? "text-[0.8125rem] leading-snug" : "text-[0.875rem] leading-snug"} ${here ? "font-semibold" : ""}`}
      >
        <Mark read={!!isRead} />
        {narrow ? (
          // On a phone the number leads the label, so the two wrap together
          // and the label gets the width a number column would take.
          <span className="line-clamp-3" style={{ maxWidth: grid.label }}>
            <span className="mr-1.5 font-mono text-[0.6875rem] font-normal text-subtle">{node.number}</span>
            {node.label}
            {here ? <span aria-hidden className="ml-1.5 inline-block size-2 rounded-full bg-coral-mark" /> : null}
          </span>
        ) : (
          <>
            <span className="w-8 shrink-0 font-mono text-xs text-subtle">{node.number}</span>
            <span className="line-clamp-2" style={{ maxWidth: grid.label }}>
              {node.label}
            </span>
            {here ? <span aria-hidden className="size-2 shrink-0 rounded-full bg-coral-mark" /> : null}
          </>
        )}
        {isRead ? <span className="sr-only"> ({g.readCount})</span> : null}
        {here ? <span className="sr-only"> ({g.here})</span> : null}
      </Link>
    );
  }

  const width = grid.boxW[node.kind];
  const count = node.children.length;

  if (node.kind === "chapter") {
    const isDone = fold.done.has(node.id);
    return (
      <div inert={inert} style={{ ...style, width }} className={place}>
        <Link
          href={node.href!}
          data-here={here || undefined}
          aria-current={here ? "location" : undefined}
          className={`flex min-h-11 items-center gap-2 rounded-[0.75rem] border py-2 pr-4 ${narrow ? "pl-2.5 text-[0.8125rem]" : "pl-3 text-[0.875rem]"} font-semibold leading-snug transition-colors hover:border-ink ${
            here ? "border-ink bg-inset" : "border-border bg-background"
          } ${node.written ? "text-foreground" : "text-muted"}`}
        >
          <span className="w-4 shrink-0 self-start font-mono text-xs font-normal leading-[1.4rem] text-subtle">{node.number}</span>
          <span className={`min-w-0 flex-1 ${narrow ? "line-clamp-3" : "line-clamp-2"}`}>
            {node.label}
            {isDone ? <CheckIcon aria-label={g.finished} role="img" className="ml-1 inline size-3.5 align-[-0.15em]" /> : null}
            {here ? <span className="sr-only"> ({g.here})</span> : null}
          </span>
        </Link>
        {count ? (
          // The tap area starts 10px inside the box, under the drawn square,
          // and reaches out over the branches, so it never covers the title.
          <button
            type="button"
            aria-expanded={p.open}
            aria-label={`${p.open ? g.tree.fold : g.tree.open} ${node.label}`}
            onClick={() => fold.toggle(node)}
            style={{ left: width - 10 }}
            className="absolute top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-start text-foreground"
          >
            <Toggle open={p.open} />
          </button>
        ) : null}
      </div>
    );
  }

  // The guide and its parts have no page of their own: the whole box opens
  // and folds what is under it. On a phone a part's numeral sits above its
  // title, so the title has the box's whole width.
  return (
    <button
      type="button"
      inert={inert}
      aria-expanded={p.open}
      onClick={() => fold.toggle(node)}
      style={{ ...style, width }}
      className={`${place} flex rounded-[0.75rem] px-3 py-2.5 pr-4 text-left text-ink ${narrow && node.kind === "part" ? "flex-col gap-0.5" : "items-start gap-2"} ${
        node.kind === "part"
          ? `${PART_TONE[p.part]} ${narrow ? "text-[0.8125rem]" : "text-[0.9375rem]"} font-semibold leading-snug`
          : `border border-ink bg-background font-punch ${narrow ? "text-[0.875rem]" : "text-[1rem]"} font-extrabold leading-tight tracking-[-0.02em]`
      }`}
    >
      {node.number ? <span className="w-6 shrink-0 font-mono text-xs font-normal leading-[1.4rem]">{node.number}</span> : null}
      <span className="min-w-0 flex-1">{node.label}</span>
      {count ? (
        <span aria-hidden className="absolute top-1/2 -right-2.5 -translate-y-1/2 text-foreground">
          <Toggle open={p.open} />
        </span>
      ) : null}
    </button>
  );
}
