"use client";

import { useEffect } from "react";
import Link from "next/link";
import { DeskPage } from "@/components/desk/desk-page";
import { Wordmark } from "@/components/wordmark";
import { site } from "@/lib/site";

/**
 * The route error boundary, in the new look.
 *
 * Must be a client component (a framework requirement), so it cannot render
 * the site header, which is a server component that reads the session. It
 * draws its own light frame instead: the wordmark home, the message, the way
 * out. "Go home" is a plain "/", which is the right home on every host.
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

  const t = site.errorPage;
  return (
    <DeskPage>
      <div className="border-b border-border px-4 py-4 sm:px-8">
        <div className="mx-auto max-w-6xl">
          <Link href="/" aria-label="Binary Semaphore home" className="inline-flex min-h-11 items-center">
            <Wordmark />
          </Link>
        </div>
      </div>
      <main className="flex-1 px-4 pt-10 pb-24 sm:px-8 sm:pt-20">
        <div className="mx-auto max-w-6xl">
          <p className="flex items-center gap-2.5 text-sm font-medium text-subtle">
            <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
            {t.label}
          </p>
          <h1 className="mt-5 text-balance text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[1] text-foreground">
            <span className="font-punch font-extrabold tracking-[-0.05em]">{t.statement}</span>{" "}
            <span className="block font-aside font-light italic tracking-[-0.03em]">{t.aside}</span>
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
              className="inline-flex min-h-12 items-center rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-transform hover:-translate-y-0.5 motion-reduce:transition-none"
            >
              {t.retry}
            </button>
            <Link href="/" className="inline-flex min-h-12 items-center rounded-full px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:bg-inset">
              {t.home}
            </Link>
          </div>
        </div>
      </main>
    </DeskPage>
  );
}
