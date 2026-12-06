"use client";

import { useRouter } from "next/navigation";
import { useId } from "react";
import { Listbox } from "@/components/listbox";
import { site } from "@/lib/site";

/**
 * The topic filter for /threads: our own listbox (never a native select, and
 * never a cloud of tag chips), which moves to ?tag= on pick so the filtered
 * list keeps its own URL.
 */
export function TopicPicker({ tags, active }: { tags: string[]; active?: string }) {
  const router = useRouter();
  const id = useId();
  const t = site.threadsPage;
  return (
    <div className="w-full max-w-xs">
      <p id={id} className="text-sm font-medium text-subtle">
        {t.tagsField}
      </p>
      <Listbox
        labelledBy={id}
        value={active ?? ""}
        onChange={(v) => router.push(v ? `/threads?tag=${encodeURIComponent(v)}` : "/threads", { scroll: false })}
        options={[{ value: "", label: t.all }, ...tags.map((tag) => ({ value: tag, label: tag }))]}
        className="mt-2"
      />
    </div>
  );
}
