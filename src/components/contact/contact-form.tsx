"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import { ArrowRightIcon } from "@/components/icons";
import { Honeypot } from "@/components/forms/honeypot";
import { HONEYPOT_FIELD, STARTED_FIELD } from "@/lib/forms/spam";

type Status = { kind: "idle" | "sending" | "sent" } | { kind: "failed"; reason?: string };

const t = site.contactPage.form;
const field =
  "w-full rounded-[0.75rem] border border-border bg-background px-4 text-base text-foreground outline-none transition-colors hover:border-subtle focus-visible:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

/**
 * The contact form, on a white card. It posts to /api/contact, which writes
 * to our private inbox; a refusal from the route (a rate limit, a bad
 * address) is shown in its own words, and any other failure offers the email
 * address instead. Inputs are 16px so a phone does not zoom into them.
 */
export function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  // The thanks replaces the form and its focused button, so focus moves to
  // the thanks: a screen reader reads it, and the keyboard is not lost.
  const thanks = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (status.kind === "sent") thanks.current?.focus();
  }, [status.kind]);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload = Object.fromEntries(
      ["name", "email", "message", HONEYPOT_FIELD, STARTED_FIELD].map((k) => [k, String(data.get(k) ?? "")]),
    );
    setStatus({ kind: "sending" });
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        form.reset();
        setStatus({ kind: "sent" });
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: unknown };
      // A 4xx from our route says what to fix; a 5xx, or a reply from
      // something in front of the route, is ours, so offer email instead.
      const reason = res.status < 500 && typeof body.error === "string" ? body.error : undefined;
      setStatus({ kind: "failed", reason });
    } catch {
      setStatus({ kind: "failed" });
    }
  }

  if (status.kind === "sent") {
    return (
      <div ref={thanks} tabIndex={-1} role="status" className="soft-raised rounded-app bg-sage p-6 text-ink outline-none sm:p-8">
        <p className="font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em]">{t.sent.title}</p>
        <p className="mt-2 text-[0.9375rem] leading-relaxed">{t.sent.body}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} aria-labelledby="form-title" className="relative soft-raised rounded-app bg-background p-6 sm:p-8">
      <Honeypot />
      <h2 id="form-title" className="font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em] text-foreground">
        {t.title}
      </h2>
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2">
          <span className="text-sm font-medium text-foreground">{t.name}</span>
          <input name="name" type="text" required autoComplete="name" className={`${field} h-12`} />
        </label>
        <label className="grid gap-2">
          <span className="text-sm font-medium text-foreground">{t.email}</span>
          <input name="email" type="email" required autoComplete="email" className={`${field} h-12`} />
        </label>
      </div>
      <label className="mt-5 grid gap-2">
        <span className="text-sm font-medium text-foreground">{t.message}</span>
        <textarea name="message" required rows={7} maxLength={5000} aria-describedby="message-hint" className={`${field} resize-y py-3 leading-relaxed`} />
        <span id="message-hint" className="text-sm text-subtle">
          {t.hint}
        </span>
      </label>
      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3">
        <button
          type="submit"
          disabled={status.kind === "sending"}
          className="soft-btn inline-flex h-12 items-center gap-2 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-transform hover:-translate-y-0.5 disabled:opacity-60 motion-reduce:transition-none"
        >
          {status.kind === "sending" ? t.sending : t.send}
          <ArrowRightIcon className="size-4" />
        </button>
        {status.kind === "failed" ? (
          <p role="alert" className="text-sm text-muted">
            {status.reason ?? (
              <>
                {t.failed}{" "}
                <a href={`mailto:${site.email}`} className="font-medium text-foreground underline underline-offset-4">
                  {site.email}
                </a>
                .
              </>
            )}
          </p>
        ) : null}
      </div>
    </form>
  );
}
