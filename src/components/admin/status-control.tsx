"use client";

import { ChevronDownIcon } from "@/components/icons";
import { Listbox } from "@/components/listbox";

/**
 * The status control, and the Save button it belongs to.
 *
 * Publishing and saving are one decision made in two steps, so they are one
 * control, split down the middle. The left half is tinted by the state it is
 * showing, so a draft looks like a draft before you read the word; the right
 * half is the single dark action on the screen.
 *
 * The picker is our own listbox (components/listbox.tsx), never the
 * operating system's menu, with the status dot drawn in its trigger. It
 * submits `status` through a hidden input; the editor is a client app, so a
 * no-script form post is not a case it has to serve.
 */

const TONE = {
  draft: "border-coral/40 bg-coral/10 text-coral",
  published: "border-border bg-card text-foreground",
  archived: "border-border bg-background text-subtle",
} as const;

export type Status = keyof typeof TONE;

const OPTIONS = (Object.keys(TONE) as Status[]).map((s) => ({ value: s, label: s }));

export function StatusControl({
  value,
  onChange,
  disabled = false,
  children,
}: {
  value: Status;
  onChange: (next: Status) => void;
  disabled?: boolean;
  /** The Save button, so the two halves cannot be separated by accident. */
  children: React.ReactNode;
}) {
  return (
    <span className="inline-flex h-8 items-stretch">
      <Listbox
        name="status"
        label="Status"
        value={value}
        onChange={(v) => onChange(v as Status)}
        options={OPTIONS}
        disabled={disabled}
        size="compact"
        className="flex"
        buttonClassName={`relative inline-flex h-full items-center gap-2 rounded-l-xl border pl-3 pr-7 font-mono text-[0.7rem] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-foreground/15 disabled:cursor-not-allowed disabled:opacity-60 ${TONE[value]}`}
        renderValue={() => (
          <>
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
            {value}
            <ChevronDownIcon aria-hidden className="pointer-events-none absolute right-2.5 h-3 w-3 opacity-60" />
          </>
        )}
      />
      {children}
    </span>
  );
}
