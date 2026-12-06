"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { aiStack } from "@/lib/ai-stack";
import { buildGuideTree, pathTo, placeId, type TreeNode } from "@/lib/guide-tree";
import type { Section } from "@/lib/chapter-sections";
import { CheckIcon } from "@/components/icons";
import { DONE_KEY, useTicks } from "@/components/ai-stack/store";
import { usePlace, useReadSections } from "@/components/ai-stack/guide/reading";

const g = aiStack.copy.guide;
const t = g.tree;

type Ctx = {
  isOpen: (n: TreeNode) => boolean;
  toggle: (n: TreeNode) => void;
  hereId: string;
  read: Record<string, Set<string>>;
  done: Set<string>;
};

/**
 * The contents as a tree (tree ref 01): the guide, its parts, their chapters
 * and every section, each row with what is under it counted. A reader sees
 * where a chapter sits, its siblings beside it and its sections below it.
 *
 * The path down to where the reader was starts open, so the tree opens on
 * their place; everything else starts folded. Rows are nested lists with
 * disclosure buttons (aria-expanded), which every screen reader announces,
 * rather than the full ARIA tree pattern. Folded rows stay in the page,
 * hidden, so the links are there for search engines and for find in page.
 *
 * `openAll` is the contents' one switch for every row; the parent remounts
 * this tree when it changes, which clears the rows the reader flipped.
 */
export function ContentsTree({ contents, openAll }: { contents: Record<string, Section[]>; openAll: boolean | null }) {
  const tree = useMemo(() => buildGuideTree(contents), [contents]);
  const place = usePlace();
  const read = useReadSections();
  const done = useTicks(DONE_KEY).ticked;
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  // A remembered section can be renamed away; fall back to its chapter.
  const path = useMemo(() => {
    if (!place) return [];
    const exact = pathTo(tree, placeId(place));
    return exact.length ? exact : pathTo(tree, place.chapter);
  }, [tree, place]);
  const onPath = new Set(path.map((n) => n.id));

  const ctx: Ctx = {
    isOpen: (n) => {
      if (n.id in flipped) return flipped[n.id];
      if (openAll === true) return true;
      // Folding the sections folds the chapters only, as in the cards; the
      // guide and its parts stay open so the chapters are still in view.
      if (openAll === false) return n.kind !== "chapter";
      return n.kind === "guide" || onPath.has(n.id);
    },
    toggle: (n) => setFlipped((f) => ({ ...f, [n.id]: !ctx.isOpen(n) })),
    // A finished chapter is marked finished, not "you are here", as in the cards.
    hereId: place && done.has(String(place.n)) ? "" : (path.at(-1)?.id ?? ""),
    read,
    done,
  };

  return (
    <nav aria-label={t.label}>
      <p className="max-w-[60ch] text-[0.9375rem] leading-relaxed text-muted">{t.hint}</p>
      <ul className="mt-6 max-w-3xl">
        <Row node={tree} ctx={ctx} />
      </ul>
    </nav>
  );
}

/** The +/- square of tree ref 01, drawn so it sits on the guide line. */
function Toggle({ open }: { open: boolean }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" className="size-5">
      <rect x="2.5" y="2.5" width="15" height="15" rx="3" fill="var(--background)" stroke="currentColor" strokeWidth="1.5" />
      <path d={open ? "M6.5 10h7" : "M6.5 10h7M10 6.5v7"} stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

/** Read sections are filled in; the rest are an open ring. */
function Mark({ read }: { read: boolean }) {
  return <span aria-hidden className={`size-3 rounded-full border-2 border-ink ${read ? "bg-ink" : "bg-background"}`} />;
}

const LABEL: Record<TreeNode["kind"], string> = {
  guide: "font-punch text-[1.125rem] font-extrabold tracking-[-0.02em]",
  part: "text-[1rem] font-semibold",
  chapter: "text-[0.9375rem] font-semibold",
  section: "text-[0.9375rem]",
};

// Wide enough for the longest number among siblings ("III", "17", "7.11"),
// so labels line up without wasting a phone's width on "I".
const NUMBER_W: Record<TreeNode["kind"], string> = { guide: "", part: "w-6", chapter: "w-5", section: "w-8" };

function Row({ node, ctx }: { node: TreeNode; ctx: Ctx }) {
  const kids = node.children;
  const open = kids.length > 0 && ctx.isOpen(node);
  const here = node.id === ctx.hereId;
  const listId = `tree-${node.id.replace(/[^a-zA-Z0-9_-]/g, "-")}`;
  const [slug, section] = node.id.split("#");
  const isRead = node.kind === "section" && ctx.read[slug]?.has(section);
  const chapterN = node.kind === "chapter" ? node.number : undefined;
  const isDone = chapterN !== undefined && ctx.done.has(chapterN);
  const readHere = node.kind === "chapter" ? kids.filter((k) => ctx.read[slug]?.has(k.id.split("#")[1])).length : 0;
  const countWord = node.kind === "section" ? "" : t.count[node.kind];

  const body = (
    <>
      {node.number ? <span className={`shrink-0 font-mono text-xs tabular-nums text-subtle ${NUMBER_W[node.kind]}`}>{node.number}</span> : null}
      <span className={`min-w-0 flex-1 leading-snug ${LABEL[node.kind]} ${node.kind === "chapter" && !node.written ? "text-muted" : "text-foreground"}`}>
        {node.label}
        {isRead ? <span className="sr-only"> ({g.readCount})</span> : null}
        {isDone ? <span className="sr-only"> ({g.finished})</span> : null}
      </span>
      {isDone ? <CheckIcon aria-hidden className="size-4 shrink-0" /> : null}
      {here ? (
        <span className="flex shrink-0 items-center gap-1.5 text-xs font-medium text-foreground">
          <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
          <span className="sr-only sm:not-sr-only">{g.here}</span>
        </span>
      ) : null}
      {kids.length ? (
        <span className="shrink-0 font-mono text-xs tabular-nums text-subtle">
          {readHere ? `${readHere}/${kids.length}` : kids.length}
          <span className="sr-only">
            {" "}
            {readHere ? `${g.of} ${kids.length} ${countWord} ${g.readCount}` : countWord}
          </span>
        </span>
      ) : null}
    </>
  );
  const box = `flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-[0.75rem] border px-3 py-2 transition-colors ${
    here ? "border-ink bg-inset" : "border-border bg-background"
  }`;

  return (
    <li>
      <div className="flex items-center">
        {node.href ? (
          <>
            {kids.length ? (
              <button
                type="button"
                aria-expanded={open}
                aria-controls={listId}
                aria-label={`${open ? t.fold : t.open} ${node.label}`}
                onClick={() => ctx.toggle(node)}
                className="flex size-11 shrink-0 items-center justify-center text-foreground"
              >
                <Toggle open={open} />
              </button>
            ) : (
              <span className="flex h-11 w-8 shrink-0 items-center justify-center sm:w-11">{node.kind === "section" ? <Mark read={!!isRead} /> : null}</span>
            )}
            <Link href={node.href} aria-current={here ? "location" : undefined} className={`${box} hover:border-ink`}>
              {body}
            </Link>
          </>
        ) : (
          // The guide and its parts have no page of their own: the whole row
          // opens and folds them.
          <button type="button" aria-expanded={open} aria-controls={listId} onClick={() => ctx.toggle(node)} className="flex min-w-0 flex-1 items-center text-left">
            <span className="flex size-11 shrink-0 items-center justify-center text-foreground">
              <Toggle open={open} />
            </span>
            <span className={`${box} hover:border-ink`}>{body}</span>
          </button>
        )}
      </div>
      {kids.length ? (
        <ul id={listId} hidden={!open} className="ml-[1.375rem] space-y-1.5 border-l border-border pt-1.5 pl-1">
          {kids.map((k) => (
            <Row key={k.id} node={k} ctx={ctx} />
          ))}
        </ul>
      ) : null}
    </li>
  );
}
