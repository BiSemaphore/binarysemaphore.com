"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { aiStack } from "@/lib/ai-stack";
import type { GuideLink } from "@/lib/guide-links";
import { chapterHref, ROMAN } from "@/lib/guide-tree";

const g = aiStack.copy.guide;
const t = g.links;

// Each part's colour: its paper for the hub and its chapters' nodes, and a
// darker line of the same hue for the links it makes (3:1 or more on white,
// the figure's own paper in either theme). Figure colours live here.
const PART_FILL = ["var(--mist)", "var(--sage)", "var(--lavender)", "var(--pear)"];
const PART_LINE = ["#0072b5", "#2e7d4f", "#6b5fb5", "#7a6a00"];

// The drawing, after the hub chart in the learning tree references (ref 09):
// the parts as hubs on the left, the chapters on an arc to the right, and a
// line from a part's hub to every chapter its chapters lean on.
const W = 1000;
const H = 860;
const CX = 150; // the arc's centre, level with the middle of the hubs
const CY = 430;
const R = 560;
const SPREAD = (41 * Math.PI) / 180;
const NODE = 14; // a chapter's radius: 22 of them fit the arc without touching
const HUB_Y = [280, 380, 480, 580];

type Node = { n: number; title: string; part: number; x: number; y: number; slug: string };

/**
 * The guide's chapters and how they lean on each other: every "(chapter 5)"
 * a chapter cites, drawn as a line from its part to the chapter it points
 * at (the learning tree, phase 4). It opens calm, the lines barely there.
 * Pick a chapter and a card opens beside it: what it leans on (solid lines
 * with an arrow) and what leans on it (dashed), an open button, and "what to
 * read first", which numbers the chapters to read before it, in order, on
 * the drawing (Shahid, 2026-12-14). On a phone the drawing would be too small
 * to tap, so the same facts are a list.
 */
export function ContentsLinks({ links }: { links: GuideLink[] }) {
  const chapters = aiStack.chapters;
  const [picked, setPicked] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [showPath, setShowPath] = useState(false);
  const focus = hovered ?? picked;

  const nodes: Node[] = useMemo(
    () =>
      chapters.map((ch, i) => {
        const a = -SPREAD + (2 * SPREAD * i) / (chapters.length - 1);
        return { n: ch.n, title: ch.title, part: ch.book - 1, slug: ch.slug, x: CX + R * Math.cos(a), y: CY + R * Math.sin(a) };
      }),
    [chapters],
  );
  const partOf = (n: number) => chapters[n - 1].book - 1;
  const leansOn = (n: number) => links.filter((l) => l.from === n).sort((a, b) => b.count - a.count);
  const leanedOnBy = (n: number) => links.filter((l) => l.to === n).sort((a, b) => b.count - a.count);
  const inbound = useMemo(() => {
    const m = new Map<number, Set<number>>();
    for (const l of links) m.set(l.to, (m.get(l.to) ?? new Set()).add(l.from));
    return m;
  }, [links]);

  const toggle = (n: number) => {
    setShowPath(false);
    setPicked((p) => (p === n ? null : n));
  };
  const close = () => {
    setShowPath(false);
    setPicked(null);
  };

  // Escape closes the card, wherever focus is.
  useEffect(() => {
    if (picked === null) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [picked]);

  // What to read before the picked chapter: the earlier chapters it leans
  // on, and the earlier chapters those lean on, in chapter order. Only
  // citations back to an earlier chapter count: a chapter also points ahead
  // ("more in chapter 16"), and following those would pull in the whole guide.
  const path = useMemo(() => {
    if (picked === null) return [];
    const need = new Set<number>();
    const walk = (n: number) => {
      for (const l of links) {
        if (l.from === n && l.to < n && !need.has(l.to)) {
          need.add(l.to);
          walk(l.to);
        }
      }
    };
    walk(picked);
    return [...need].sort((a, b) => a - b);
  }, [picked, links]);
  const step = (n: number) => (showPath ? path.indexOf(n) + 1 : 0);

  return (
    <section aria-labelledby="links-title">
      <h3 id="links-title" className="font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em] text-foreground">
        {t.label}
      </h3>
      <p className="mt-2 max-w-[60ch] text-[0.9375rem] leading-relaxed text-muted">{t.hint}</p>

      {/* The drawing, from sm up: paper, so it stays light in dark mode. */}
      <figure className="mt-6 hidden overflow-hidden rounded-app border border-border bg-paper-white p-4 text-ink sm:block sm:p-6">
        <p className="mb-2 text-sm text-ink/80">{t.pick}</p>
        <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="group" aria-label={t.label}>
          {/* Arrowheads, one per part colour, for the picked chapter's lines. */}
          <defs>
            {PART_LINE.map((c, pi) => (
              <marker key={pi} id={`lk-arrow-${pi}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 1 L9 5 L0 9 z" fill={c} />
              </marker>
            ))}
          </defs>

          {/* The links: barely there until a chapter is in focus, then only
              its own lines are drawn strongly, from the chapter itself:
              solid with an arrow to what it leans on, dashed with an arrow
              from what leans on it. */}
          {links.map((l) => {
            const to = nodes[l.to - 1];
            const from = nodes[l.from - 1];
            const out = focus !== null && l.from === focus;
            const inn = focus !== null && l.to === focus;
            const own = out || inn;
            const d = own
              ? `M${from.x - NODE} ${from.y} C${from.x - 240} ${from.y}, ${to.x - 240} ${to.y}, ${to.x - NODE - 3} ${to.y}`
              : `M${CX - 60} ${HUB_Y[partOf(l.from)]} C${CX + 160} ${HUB_Y[partOf(l.from)]}, ${to.x - 200} ${to.y}, ${to.x - NODE} ${to.y}`;
            const opacity = focus === null ? 0.06 : own ? 0.95 : 0.03;
            return (
              <path
                key={`${l.from}-${l.to}`}
                d={d}
                fill="none"
                stroke={PART_LINE[partOf(l.from)]}
                strokeWidth={own ? Math.min(1.75 + (l.count - 1) * 0.5, 4) : Math.min(1.25 + (l.count - 1) * 0.6, 4)}
                strokeDasharray={inn && !out ? "6 5" : undefined}
                markerEnd={own ? `url(#lk-arrow-${partOf(l.from)})` : undefined}
                strokeOpacity={opacity}
                className="transition-[stroke-opacity] duration-200 motion-reduce:transition-none"
              />
            );
          })}

          {/* The parts, as hubs. */}
          {HUB_Y.map((y, pi) => (
            <g key={pi} aria-hidden>
              <circle cx={CX - 60} cy={y} r={30} fill={PART_FILL[pi]} stroke={PART_LINE[pi]} strokeWidth={1.5} />
              <circle cx={CX - 60} cy={y} r={3.5} fill={PART_LINE[pi]} />
              <text x={CX - 104} y={y + 5} textAnchor="end" fontFamily="var(--font-mono), monospace" fontSize="15" fill="var(--ink)">
                {ROMAN[pi]}
              </text>
            </g>
          ))}

          {/* The chapters, on the arc: each a control that picks it. */}
          {nodes.map((node) => {
            const isPicked = picked === node.n;
            const linked = links.some((l) => (l.from === focus && l.to === node.n) || (l.to === focus && l.from === node.n));
            const dim = showPath ? picked !== node.n && step(node.n) === 0 : focus !== null && focus !== node.n && !linked;
            const n = step(node.n);
            const outs = leansOn(node.n).map((l) => l.to);
            const ins = [...(inbound.get(node.n) ?? [])].sort((a, b) => a - b);
            return (
              <g
                key={node.n}
                role="button"
                tabIndex={0}
                aria-pressed={isPicked}
                aria-label={`${g.chapterCap} ${node.n}, ${node.title}. ${t.leansOn} ${outs.length ? outs.join(", ") : t.none}; ${t.leanedOnBy.toLowerCase()} ${ins.length ? ins.join(", ") : t.none}.`}
                onClick={() => toggle(node.n)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    toggle(node.n);
                  }
                }}
                onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(node.n)}
                onPointerLeave={() => setHovered(null)}
                className="group/node cursor-pointer outline-none"
                opacity={dim ? 0.35 : 1}
              >
                {/* The keyboard's ring: ink, outside the node, unlike a pick. */}
                <circle cx={node.x} cy={node.y} r={NODE + 7} fill="none" stroke="var(--ink)" strokeWidth={2} strokeDasharray="3 3" className="opacity-0 group-focus-visible/node:opacity-100" />
                <circle cx={node.x} cy={node.y} r={NODE} fill={PART_FILL[node.part]} stroke={isPicked ? "var(--ink)" : PART_LINE[node.part]} strokeWidth={isPicked ? 3 : 1.5} />
                <text x={node.x} y={node.y + 4.5} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontSize="12" fill="var(--ink)">
                  {node.n}
                </text>
                <text x={node.x + 24} y={node.y + 5} fontSize="15" fontWeight={isPicked || n ? 700 : 400} fill="var(--ink)">
                  {node.title}
                </text>
                {/* Its place in the read-first path: a numbered step. */}
                {n ? (
                  <g aria-hidden>
                    <circle cx={node.x - NODE - 16} cy={node.y} r={11} fill="var(--ink)" />
                    <text x={node.x - NODE - 16} y={node.y + 4} textAnchor="middle" fontSize="12" fontWeight={700} fill="var(--paper-white)">
                      {n}
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>

        {/* The card beside the picked chapter, to its left where the lines
            run, so the chapter list stays readable. */}
        {picked !== null ? (
          <Card
            n={picked}
            x={nodes[picked - 1].x}
            y={nodes[picked - 1].y}
            leansOn={leansOn(picked).map((l) => l.to)}
            leanedOnBy={leanedOnBy(picked).map((l) => l.from)}
            path={path}
            showPath={showPath}
            onPath={() => setShowPath((v) => !v)}
            onClose={close}
          />
        ) : null}
        </div>

        <figcaption className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-4 text-sm">
          <span className="inline-flex items-center gap-2">
            <svg aria-hidden width="30" height="8" viewBox="0 0 30 8"><path d="M1 4H24" stroke="var(--ink)" strokeWidth="2" /><path d="M23 1 L29 4 L23 7z" fill="var(--ink)" /></svg>
            {t.solid}
          </span>
          <span className="inline-flex items-center gap-2">
            <svg aria-hidden width="30" height="8" viewBox="0 0 30 8"><path d="M1 4H24" stroke="var(--ink)" strokeWidth="2" strokeDasharray="5 4" /><path d="M23 1 L29 4 L23 7z" fill="var(--ink)" /></svg>
            {t.dashed}
          </span>
          <span className="basis-full sm:basis-auto" />
          <span className="text-ink/80">{t.legend}:</span>
          {aiStack.books.map((part, pi) => (
            <span key={part.n} className="inline-flex items-center gap-2">
              <span aria-hidden className="h-0.5 w-6 rounded-full" style={{ background: PART_LINE[pi] }} />
              {g.part} {ROMAN[pi]}, {part.title}
            </span>
          ))}
        </figcaption>

      </figure>

      {/* The same facts as a list, for a phone. */}
      <ol className="mt-6 space-y-2 sm:hidden">
        {chapters.map((ch) => {
          const outs = leansOn(ch.n).map((l) => l.to);
          const ins = [...(inbound.get(ch.n) ?? [])].sort((a, b) => a - b);
          return (
            <li key={ch.n} className="rounded-app border border-border p-4">
              <Link href={chapterHref(ch.slug)} className="flex items-baseline gap-3 font-semibold text-foreground">
                <span className="w-6 shrink-0 font-mono text-xs text-subtle">{ch.n}</span>
                {ch.title}
              </Link>
              <p className="mt-2 pl-9 text-sm text-muted">
                {t.leansOn}: {outs.length ? outs.join(", ") : t.none}
                <span className="block">
                  {t.leanedOnBy}: {ins.length ? ins.join(", ") : t.none}
                </span>
              </p>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

function Card({
  n,
  x,
  y,
  leansOn,
  leanedOnBy,
  path,
  showPath,
  onPath,
  onClose,
}: {
  n: number;
  x: number;
  y: number;
  leansOn: number[];
  leanedOnBy: number[];
  path: number[];
  showPath: boolean;
  onPath: () => void;
  onClose: () => void;
}) {
  const ch = aiStack.chapters[n - 1];
  const title = (m: number) => aiStack.chapters[m - 1].title;
  const list = (ns: number[]) =>
    ns.length ? (
      <span className="flex flex-wrap gap-x-3 gap-y-1">
        {ns.map((m) => (
          <Link key={m} href={chapterHref(aiStack.chapters[m - 1].slug)} className="underline underline-offset-4 hover:text-ink">
            {m} {title(m)}
          </Link>
        ))}
      </span>
    ) : (
      <span className="text-ink/70">{t.none}</span>
    );
  // Beside the node, on its left; kept inside the drawing top and bottom.
  const top = Math.min(Math.max((y / H) * 100, 18), 72);
  const right = 100 - ((x - NODE - 34) / W) * 100;
  return (
    <div
      role="dialog"
      aria-label={`${g.chapterCap} ${n}, ${ch.title}`}
      aria-live="polite"
      className="absolute z-10 w-[min(22rem,46%)] -translate-y-1/2 rounded-[1rem] border border-ink/10 bg-paper-white p-4 text-[0.875rem] text-ink shadow-[0_18px_40px_-18px_rgb(17_17_17/0.35)]"
      style={{ top: `${top}%`, right: `${right}%` }}
    >
      <div className="flex items-start justify-between gap-3">
        <p className="font-punch text-[1.0625rem] font-extrabold leading-tight tracking-[-0.02em]">
          <span className="mr-1.5 font-mono text-xs font-normal text-ink/70">{n}</span>
          {ch.title}
        </p>
        <button type="button" onClick={onClose} aria-label={t.close} className="-mr-1 -mt-1 inline-flex size-8 shrink-0 items-center justify-center rounded-full text-ink/70 hover:bg-ink/5 hover:text-ink">
          <svg aria-hidden viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>

      {showPath ? (
        <div className="mt-3">
          <p className="text-ink/80">{path.length ? t.pathTitle : t.noPath}</p>
          {path.length ? (
            <ol className="mt-2 space-y-1">
              {path.map((m, i) => (
                <li key={m} className="flex gap-2">
                  <span className="inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-ink text-[0.6875rem] font-bold text-paper-white">{i + 1}</span>
                  <Link href={chapterHref(aiStack.chapters[m - 1].slug)} className="underline underline-offset-4 hover:text-ink">
                    {m} {title(m)}
                  </Link>
                </li>
              ))}
            </ol>
          ) : null}
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <p className="grid gap-1">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink/70">{t.leansOn}</span>
            {list(leansOn)}
          </p>
          <p className="grid gap-1">
            <span className="text-xs font-semibold uppercase tracking-[0.06em] text-ink/70">{t.leanedOnBy}</span>
            {list(leanedOnBy)}
          </p>
        </div>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Link href={chapterHref(ch.slug)} className="inline-flex h-9 items-center rounded-full bg-ink px-4 text-[0.8125rem] font-semibold text-paper-white">
          {t.open}
        </Link>
        <button type="button" onClick={onPath} aria-pressed={showPath} className="inline-flex h-9 items-center rounded-full border border-ink/20 px-4 text-[0.8125rem] font-semibold hover:bg-ink/5">
          {showPath ? t.hidePath : t.readFirst}
        </button>
      </div>
    </div>
  );
}
