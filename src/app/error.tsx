"use client";

import { useEffect } from "react";
import Link from "next/link";
import { errorCopy as t } from "@/lib/site/error-copy";

/**
 * The route error boundary, in the new look.
 *
 * It is a client component (a framework requirement) and is bundled into
 * every route, so it stays small: its copy comes from a module of its own,
 * not site.ts, and it draws its own light frame rather than DeskPage (whose
 * fonts would load everywhere) or the header (a server component that reads
 * the session). The `desk` class still gives it the new look's white tokens;
 * the type is the faces the root layout already loads. "/" is the right home
 * on every host, so the links are plain.
 */
export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // The digest is the only handle on the server-side stack, which is not sent
    // to the browser. Without logging it here there is nothing to correlate a
    // report against.
    console.error("Route error", {
      digest: error.digest,
      message: error.message,
    });
  }, [error]);

  return (
    <div className="desk flex min-h-full flex-1 flex-col">
      <div className="border-b border-border px-4 py-4 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link href="/" aria-label={t.homeLabel} className="inline-flex min-h-11 items-center">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small local SVG; next/image adds nothing */}
            <img src="/brand/logo.svg" alt="" width={194} height={28} className="h-7 w-auto dark:hidden" />
            {/* eslint-disable-next-line @next/next/no-img-element -- a small local SVG; next/image adds nothing */}
            <img src="/brand/logo-dark.svg" alt="" width={194} height={28} className="hidden h-7 w-auto dark:block" />
          </Link>
        </div>
      </div>
      <main className="flex-1 px-4 pt-10 pb-24 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-6xl">
          <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
            <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
            {t.label}
          </p>
          <h1 className="mt-5 text-balance font-display text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[1] text-foreground">
            <span className="font-extrabold tracking-[-0.045em]">{t.statement}</span>{" "}
            <span className="block font-light tracking-[-0.03em] text-muted">{t.aside}</span>
          </h1>
          <p className="mt-7 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">{t.lead}</p>

          {error.digest ? (
            <p className="mt-6 inline-block rounded-full bg-inset px-4 py-2 font-mono text-xs text-muted">
              {t.reference}: {error.digest}
            </p>
          ) : null}

          <div className="mt-8 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={reset}
              className="soft-btn inline-flex min-h-12 items-center rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              {t.retry}
            </button>
            <Link href="/" className="inline-flex min-h-12 items-center rounded-full px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:bg-inset">
              {t.home}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
