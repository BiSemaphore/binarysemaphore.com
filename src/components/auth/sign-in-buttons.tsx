"use client";

import { useState } from "react";
import { createClient } from "@/utils/supabase/client";
import { GitHubIcon, GoogleIcon } from "@/components/icons";
import { site } from "@/lib/site";

type Provider = "github" | "google";

const t = site.loginPage;

// The older look (learn, resume, admin sign-in) and the new look (/login):
// tall round buttons, GitHub filled as the one primary action.
const LOOK = {
  card: {
    github: "inline-flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-card-hover disabled:opacity-60",
    google: "inline-flex w-full items-center justify-center gap-3 rounded-xl border border-border bg-card px-5 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-card-hover disabled:opacity-60",
  },
  desk: {
    github: "soft-btn inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-full bg-foreground px-6 text-[0.9375rem] font-semibold text-background transition-colors hover:bg-foreground/85 disabled:opacity-60",
    google: "inline-flex min-h-13 w-full items-center justify-center gap-3 rounded-full border border-ink/15 bg-paper-white px-6 text-[0.9375rem] font-semibold text-ink transition-colors hover:border-ink/40 disabled:opacity-60",
  },
};

export function SignInButtons({ next = "/account", look = "card" }: { next?: string; look?: keyof typeof LOOK }) {
  const [loading, setLoading] = useState<Provider | null>(null);

  async function signIn(provider: Provider) {
    setLoading(provider);
    const supabase = createClient();
    const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    // On success the browser is redirected to the provider; only reset on error.
    if (error) setLoading(null);
  }

  return (
    <div className="grid gap-3">
      <button
        type="button"
        onClick={() => signIn("github")}
        disabled={loading !== null}
        className={LOOK[look].github}
      >
        <GitHubIcon className="h-5 w-5" />
        {loading === "github" ? t.redirecting : t.github}
      </button>
      <button
        type="button"
        onClick={() => signIn("google")}
        disabled={loading !== null}
        className={LOOK[look].google}
      >
        <GoogleIcon className="h-5 w-5" />
        {loading === "google" ? t.redirecting : t.google}
      </button>
    </div>
  );
}
