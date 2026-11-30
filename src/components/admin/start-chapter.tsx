"use client";

import { useActionState } from "react";
import { createAction, type CreateState } from "@/app/admin/create";

const initial: CreateState = { ok: null };

/**
 * Start a chapter of the AI stack guide that has no row yet: one button that
 * creates the draft with its slug and title from the config, then opens the
 * editor (createAction redirects there).
 */
export function StartChapter({ slug, title }: { slug: string; title: string }) {
  const [state, action, pending] = useActionState(createAction, initial);
  return (
    <form action={action} className="flex flex-wrap items-center justify-end gap-x-2 gap-y-1">
      <input type="hidden" name="collection" value="chapter" />
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="title" value={title} />
      {state.ok === false ? <span className="order-last basis-full text-right text-xs text-coral">{state.error}</span> : null}
      <button type="submit" disabled={pending} className="rounded border border-border px-2.5 py-1 text-xs text-foreground transition-colors hover:bg-card-hover disabled:opacity-60">
        {pending ? "starting" : "start"}
      </button>
    </form>
  );
}
