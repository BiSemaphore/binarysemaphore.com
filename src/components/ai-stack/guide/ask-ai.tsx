"use client";

import { useId, useRef, useState } from "react";
import { aiStack } from "@/lib/ai-stack";
import { CheckIcon, CopyIcon } from "@/components/icons";
import { Listbox } from "@/components/listbox";
import { ROOT_DOMAIN } from "@/lib/subdomains";

const a = aiStack.copy.ask;

const fill = (text: string, values: Record<string, string>) => text.replace(/\{(\w+)\}/g, (m, k: string) => values[k] ?? m);

/**
 * Ask an AI about it: pick the whole chapter or one section, pick how you
 * want it explained, and copy a prompt that carries the context (whose guide,
 * which chapter, a link to it) into any assistant. Nothing is sent from
 * here; the reader takes the prompt wherever they like.
 */
export function AskAi({ n, slug, chapter, what, sections }: { n: number; slug: string; chapter: string; what: string; sections: { id: string; text: string }[] }) {
  const [topic, setTopic] = useState("");
  const [kind, setKind] = useState(a.kinds[0].id);
  const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
  const area = useRef<HTMLParagraphElement>(null);
  const timer = useRef<number | undefined>(undefined);
  const topicId = useId();
  const promptId = useId();

  const section = sections.find((s) => s.id === topic);
  const subject = section ? fill(a.topicSection, { section: section.text }) : a.topicChapter;
  const ask = a.kinds.find((k) => k.id === kind) ?? a.kinds[0];
  // The chapter's own address, at the picked section when there is one.
  const url = `https://${ROOT_DOMAIN}/ai-stack?chapter=${slug}&${a.utm}${section ? `#${section.id}` : ""}`;
  const prompt = `${fill(a.context, { n: String(n), chapter, what, url })}\n\n${fill(ask.prompt, { topic: subject })} ${a.source}`;

  const copy = async () => {
    window.clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText(prompt);
      setState("copied");
      // "Copied" settles back; a second press restarts the wait.
      timer.current = window.setTimeout(() => setState("idle"), 2500);
    } catch {
      // No clipboard (an old browser, or permission refused): select the
      // text so a long press or Ctrl+C still works, and keep the hint until
      // the reader changes something.
      if (area.current) window.getSelection()?.selectAllChildren(area.current);
      setState("failed");
    }
  };

  return (
    <div>
      <h3 className="font-punch text-[1.5rem] font-extrabold tracking-[-0.03em]">{a.title}</h3>
      <p className="mt-2 max-w-[56ch] text-[1rem] leading-relaxed text-muted">{a.hint}</p>

      <p id={topicId} className="mt-6 text-sm font-medium text-subtle">
        {a.topicLabel}
      </p>
      <Listbox
        labelledBy={topicId}
        value={topic}
        onChange={(v) => {
          setTopic(v);
          setState("idle");
        }}
        options={[{ value: "", label: a.wholeChapter }, ...sections.map((s, i) => ({ value: s.id, label: `${n}.${i + 1} ${s.text}`, typeahead: s.text }))]}
        className="mt-2 max-w-xl"
      />

      <fieldset className="mt-6">
        <legend className="text-sm font-medium text-subtle">{a.kindLabel}</legend>
        <div className="mt-2 grid gap-2 sm:grid-cols-2">
          {a.kinds.map((k) => {
            const on = k.id === kind;
            return (
              <label
                key={k.id}
                className={`flex min-h-16 cursor-pointer items-center gap-4 rounded-[1.25rem] px-5 py-3 text-ink transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-ink ${on ? "bg-mist" : "bg-inset hover:bg-mist/50 dark:hover:bg-inset"}`}
              >
                <input
                  type="radio"
                  name={`${topicId}-kind`}
                  value={k.id}
                  checked={on}
                  onChange={() => {
                    setKind(k.id);
                    setState("idle");
                  }}
                  className="sr-only"
                />
                <span className="min-w-0 flex-1">
                  <span className="block text-[1rem] font-semibold leading-snug">{k.title}</span>
                  <span className="mt-0.5 block text-sm leading-snug text-ink/80">{k.line}</span>
                </span>
                <span aria-hidden className={`flex size-6 shrink-0 items-center justify-center rounded-full ${on ? "bg-ink text-paper-white" : "border-2 border-ink/25"}`}>
                  {on ? <CheckIcon className="size-3.5" /> : null}
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <p id={promptId} className="mt-6 text-sm font-medium text-subtle">
        {a.promptLabel}
      </p>
      {/* The prompt as text at its full height, never a box that hides
          half of it on a phone. */}
      <div role="group" aria-labelledby={promptId} className="relative mt-2 soft-raised rounded-app bg-inset p-5 pr-16 sm:p-6 sm:pr-16">
        {/* Copy is a small icon in the corner: the prompt is the point, the
            copy is how you take it away. */}
        <button
          type="button"
          onClick={copy}
          aria-label={state === "copied" ? a.copied : a.copy}
          title={state === "copied" ? a.copied : a.copy}
          className="absolute top-3 right-3 inline-flex size-11 items-center justify-center rounded-full text-foreground transition-colors hover:bg-paper-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink"
        >
          {state === "copied" ? <CheckIcon className="size-5" /> : <CopyIcon className="size-5" />}
        </button>
        <p ref={area} className="whitespace-pre-wrap break-words font-mono text-[0.8125rem] leading-relaxed text-foreground">
          {prompt}
        </p>
        <p aria-live="polite" className={state === "idle" ? "sr-only" : "mt-3 text-sm text-muted"}>
          {state === "failed" ? a.copyFailed : state === "copied" ? a.copied : ""}
        </p>
      </div>
    </div>
  );
}
