"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { aiStack } from "@/lib/ai-stack";
import { buildGuideTree, type TreeKind, type TreeNode } from "@/lib/guide-tree";
import type { Section } from "@/lib/chapter-sections";
import { CheckIcon } from "@/components/icons";
import { useReadSections } from "@/components/ai-stack/guide/reading";
import { useGuideFolding } from "@/components/ai-stack/guide/folding";
import { Mark, Toggle } from "@/components/ai-stack/guide/contents-tree";

const g = aiStack.copy.guide;
const t = g.map;

// The map's grid. Each depth is a column with a fixed width, so a branch can
// leave from the box's right edge without measuring any text: the guide,
// then the parts, the chapters, and the sections as plain labels. A folded
// row takes its own height; an open one sits midway between its first and
// last child, the classic tidy tree.
//
// A phone gets a narrower grid: smaller boxes and wrapping section labels,
// so a chapter and its sections fit on one screen side by side.
type Grid = { colX: Record<TreeKind, number>; boxW: Record<Exclude<TreeKind, "section">, number>; rowH: Record<TreeKind, number>; width: number; label: number };
const WIDE: Grid = {
  colX: { guide: 0, part: 216, chapter: 448, section: 728 },
  boxW: { guide: 160, part: 176, chapter: 224 },
  rowH: { guide: 72, part: 76, chapter: 64, section: 44 },
  width: 1120,
  label: 400,
};
const NARROW: Grid = {
  colX: { guide: 0, part: 136, chapter: 280, section: 440 },
  boxW: { guide: 112, part: 120, chapter: 132 },
  rowH: { guide: 88, part: 88, chapter: 84, section: 64 },
  width: 620,
  label: 158,
};
const PAD = 12;
const PART_TONE = ["bg-mist", "bg-sage", "bg-lavender"];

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

// A branch: out of the parent's toggle, into the child's left edge.
function branch(from: Placed, to: Placed, grid: Grid) {
  const x1 = from.x + grid.boxW[from.node.kind as keyof Grid["boxW"]] + 10;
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
 * +/- where its branches leave, and its title goes to the chapter. On a
 * phone the map is wider than the screen, so it scrolls sideways in its own
 * frame (never the page) and starts with the reader's place in view.
 */
export function ContentsMap({ contents, openAll }: { contents: Record<string, Section[]>; openAll: boolean | null }) {
  const tree = useMemo(() => buildGuideTree(contents), [contents]);
  const read = useReadSections();
  const fold = useGuideFolding(tree, openAll, (n, onPath) => n.kind !== "chapter" || onPath);
  const grid = useGrid();
  const { placed, height } = layout(tree, fold.isOpen, grid);
  const frame = useRef<HTMLDivElement>(null);

  // When the map is wider than its frame and the reader has a place, start
  // at the chapters: their own chapter and its siblings on the left, its
  // sections beside them. The parts and the guide are a swipe away.
  useEffect(() => {
    const el = frame.current;
    if (!el || !fold.hereId || el.scrollWidth <= el.clientWidth) return;
    el.scrollLeft = grid.colX.chapter - 12;
  }, [fold.hereId, grid]);

  return (
    <nav aria-label={t.label}>
      <p className="max-w-[60ch] text-[0.9375rem] leading-relaxed text-muted">{t.hint}</p>
      <p className="mt-2 text-sm text-subtle sm:hidden">{t.swipe}</p>
      <div ref={frame} className="-mx-4 mt-6 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
        <div className="relative" style={{ width: grid.width, height }}>
          <svg aria-hidden width={grid.width} height={height} className="absolute inset-0 text-ink">
            {placed
              .filter((p) => p.parent)
              .map((p) => {
                const lit = fold.onPath.has(p.node.id);
                return (
                  <path
                    key={p.node.id}
                    d={branch(p.parent!, p, grid)}
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity={lit ? 1 : 0.5}
                    strokeWidth={lit ? 2 : 1.25}
                  />
                );
              })}
          </svg>
          {placed.map((p) => (
            <MapNode key={p.node.id} p={p} grid={grid} fold={fold} read={read} />
          ))}
        </div>
      </div>
    </nav>
  );
}

function MapNode({ p, grid, fold, read }: { p: Placed; grid: Grid; fold: ReturnType<typeof useGuideFolding>; read: Record<string, Set<string>> }) {
  const narrow = grid === NARROW;
  const { node } = p;
  const here = node.id === fold.hereId;
  const style = { left: p.x, top: p.y };
  const place = "absolute -translate-y-1/2";

  if (node.kind === "section") {
    const [slug, section] = node.id.split("#");
    const isRead = read[slug]?.has(section);
    return (
      <Link
        href={node.href!}
        data-here={here || undefined}
        aria-current={here ? "location" : undefined}
        style={style}
        className={`${place} flex min-h-11 items-center gap-2.5 rounded-[0.5rem] pr-2 text-foreground hover:underline ${narrow ? "text-[0.8125rem] leading-snug" : "whitespace-nowrap text-[0.875rem] leading-none"} ${here ? "font-semibold" : ""}`}
      >
        <Mark read={!!isRead} />
        {narrow ? (
          // On a phone the number leads the label, so the two wrap together
          // and the label gets the width a number column would take.
          <span style={{ maxWidth: grid.label }}>
            <span className="mr-1.5 font-mono text-[0.6875rem] font-normal text-subtle">{node.number}</span>
            {node.label}
            {here ? <span aria-hidden className="ml-1.5 inline-block size-2 rounded-full bg-coral-mark" /> : null}
          </span>
        ) : (
          <>
            <span className="w-8 shrink-0 font-mono text-xs text-subtle">{node.number}</span>
            <span style={{ maxWidth: grid.label }}>{node.label}</span>
            {here ? <span aria-hidden className="size-2 shrink-0 rounded-full bg-coral-mark" /> : null}
          </>
        )}
        {isRead ? <span className="sr-only"> ({g.readCount})</span> : null}
        {here ? <span className="sr-only">{g.here}</span> : null}
      </Link>
    );
  }

  const width = grid.boxW[node.kind];
  const count = node.children.length;
  const toggle = count ? (
    <span aria-hidden className="absolute top-1/2 -right-2.5 -translate-y-1/2 text-foreground">
      <Toggle open={p.open} />
    </span>
  ) : null;

  if (node.kind === "chapter") {
    const isDone = fold.done.has(node.number!);
    return (
      <div style={{ ...style, width }} className={place}>
        <Link
          href={node.href!}
          data-here={here || undefined}
          aria-current={here ? "location" : undefined}
          className={`flex min-h-11 items-center gap-2 rounded-[0.75rem] border py-2 pr-4 ${narrow ? "pl-2.5" : "pl-3"} font-semibold leading-snug transition-colors hover:border-ink ${narrow ? "text-[0.8125rem]" : "text-[0.875rem]"} ${
            here ? "border-ink bg-inset" : "border-border bg-background"
          } ${node.written ? "text-foreground" : "text-muted"}`}
        >
          <span className="w-4 shrink-0 self-start font-mono text-xs font-normal leading-[1.4rem] text-subtle">{node.number}</span>
          <span className="min-w-0 flex-1">
            {node.label}
            {isDone ? <CheckIcon aria-label={g.finished} role="img" className="ml-1 inline size-3.5 align-[-0.15em]" /> : null}
            {here ? <span className="sr-only"> ({g.here})</span> : null}
          </span>
        </Link>
        {count ? (
          <button
            type="button"
            aria-expanded={p.open}
            aria-label={`${p.open ? g.tree.fold : g.tree.open} ${node.label}`}
            onClick={() => fold.toggle(node)}
            className="absolute top-1/2 -right-[22px] flex size-11 -translate-y-1/2 items-center justify-center text-foreground"
          >
            <Toggle open={p.open} />
          </button>
        ) : null}
      </div>
    );
  }

  // The guide and its parts have no page of their own: the whole box opens
  // and folds what is under it.
  return (
    <button
      type="button"
      aria-expanded={p.open}
      onClick={() => fold.toggle(node)}
      style={{ ...style, width }}
      className={`${place} flex items-start gap-2 rounded-[0.75rem] px-3 py-2.5 pr-4 text-left text-ink ${
        node.kind === "part" ? `${PART_TONE[p.part]} ${narrow ? "text-[0.8125rem]" : "text-[0.9375rem]"} font-semibold leading-snug` : `border border-ink bg-background font-punch ${narrow ? "text-[0.875rem]" : "text-[1rem]"} font-extrabold leading-tight tracking-[-0.02em]`
      }`}
    >
      {node.number ? <span className="w-6 shrink-0 font-mono text-xs font-normal leading-[1.4rem]">{node.number}</span> : null}
      <span className="min-w-0 flex-1">{node.label}</span>
      {toggle}
    </button>
  );
}
