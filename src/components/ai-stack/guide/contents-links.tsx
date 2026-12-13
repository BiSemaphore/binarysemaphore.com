"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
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
 * at (the learning tree, phase 4). Pick a chapter to see what it leans on
 * and what leans on it, with links to both. On a phone the drawing would be
 * too small to tap, so the same facts are a list.
 */
export function ContentsLinks({ links }: { links: GuideLink[] }) {
  const chapters = aiStack.chapters;
  const [picked, setPicked] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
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
  const most = [...inbound.entries()].sort((a, b) => b[1].size - a[1].size)[0];

  const toggle = (n: number) => setPicked((p) => (p === n ? null : n));

  return (
    <section aria-labelledby="links-title">
      <h3 id="links-title" className="font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em] text-foreground">
        {t.label}
      </h3>
      <p className="mt-2 max-w-[60ch] text-[0.9375rem] leading-relaxed text-muted">{t.hint}</p>

      {/* The drawing, from sm up: paper, so it stays light in dark mode. */}
      <figure className="mt-6 hidden overflow-hidden rounded-app border border-border bg-paper-white p-4 text-ink sm:block sm:p-6">
        <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="group" aria-label={t.label}>
          {/* The links: under everything, faded when a chapter is picked
              unless they touch it. */}
          {links.map((l) => {
            const to = nodes[l.to - 1];
            const on = focus === null || l.from === focus || l.to === focus;
            // A line starts at its part's hub; for the picked chapter's own
            // links it starts at the chapter, bowing left between the two, so
            // what it leans on is drawn from it.
            const own = focus !== null && l.from === focus;
            const from = nodes[l.from - 1];
            const d = own
              ? `M${from.x - NODE} ${from.y} C${from.x - 240} ${from.y}, ${to.x - 240} ${to.y}, ${to.x - NODE} ${to.y}`
              : `M${CX - 60} ${HUB_Y[partOf(l.from)]} C${CX + 160} ${HUB_Y[partOf(l.from)]}, ${to.x - 200} ${to.y}, ${to.x - NODE} ${to.y}`;
            return (
              <path
                key={`${l.from}-${l.to}`}
                d={d}
                fill="none"
                stroke={PART_LINE[partOf(l.from)]}
                strokeWidth={Math.min(1.25 + (l.count - 1) * 0.6, 4)}
                strokeOpacity={on ? (focus === null ? 0.45 : 0.95) : 0.07}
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
            const dim = focus !== null && focus !== node.n && !links.some((l) => (l.from === focus && l.to === node.n) || (l.to === focus && l.from === node.n));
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
                <text x={node.x + 24} y={node.y + 5} fontSize="15" fontWeight={isPicked ? 700 : 400} fill="var(--ink)">
                  {node.title}
                </text>
              </g>
            );
          })}
        </svg>

        <figcaption className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-4 text-sm">
          <span className="text-ink/80">{t.legend}:</span>
          {aiStack.books.map((part, pi) => (
            <span key={part.n} className="inline-flex items-center gap-2">
              <span aria-hidden className="h-0.5 w-6 rounded-full" style={{ background: PART_LINE[pi] }} />
              {g.part} {ROMAN[pi]}, {part.title}
            </span>
          ))}
        </figcaption>

        {/* What the picked chapter leans on and what leans on it. */}
        <div aria-live="polite" className="mt-4 rounded-[1rem] bg-inset p-4 text-[0.9375rem] sm:p-5">
          {picked !== null ? (
            <Detail n={picked} leansOn={leansOn(picked).map((l) => l.to)} leanedOnBy={leanedOnBy(picked).map((l) => l.from)} />
          ) : (
            <p>
              {t.pick}
              {most ? (
                <span className="text-ink/80">
                  {" "}
                  {t.mostLeanedOn}: {g.chapter} {most[0]}, {chapters[most[0] - 1].title} ({most[1].size} {t.chaptersWord}).
                </span>
              ) : null}
            </p>
          )}
        </div>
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

function Detail({ n, leansOn, leanedOnBy }: { n: number; leansOn: number[]; leanedOnBy: number[] }) {
  const ch = aiStack.chapters[n - 1];
  const list = (ns: number[]) =>
    ns.length ? (
      <span className="flex flex-wrap gap-x-3 gap-y-1">
        {ns.map((m) => (
          <Link key={m} href={chapterHref(aiStack.chapters[m - 1].slug)} className="font-semibold underline underline-offset-4">
            {m} {aiStack.chapters[m - 1].title}
          </Link>
        ))}
      </span>
    ) : (
      <span className="text-ink/80">{t.none}</span>
    );
  return (
    <div className="space-y-2">
      <p className="font-punch text-[1.125rem] font-extrabold tracking-[-0.02em]">
        {g.chapterCap} {n}, {ch.title}{" "}
        <Link href={chapterHref(ch.slug)} className="ml-2 text-sm font-semibold text-brand underline underline-offset-4">
          {t.read} {n}
        </Link>
      </p>
      <p className="grid gap-1 sm:grid-cols-[8rem_1fr]">
        <span className="text-ink/80">{t.leansOn}</span>
        {list(leansOn)}
      </p>
      <p className="grid gap-1 sm:grid-cols-[8rem_1fr]">
        <span className="text-ink/80">{t.leanedOnBy}</span>
        {list(leanedOnBy)}
      </p>
    </div>
  );
}
