import { NextResponse } from "next/server";
import { createClient } from "@/utils/supabase/server";
import { safeNext } from "@/lib/safe-next";
import { isTrustedHost } from "@/lib/subdomains";

/**
 * OAuth callback. The provider redirects here with a `code`; we exchange it for
 * a session (cookies are set by the SSR client) and forward to `next`.
 */
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  // Untrusted: only a path on this site, never another host.
  const next = safeNext(searchParams.get("next"), "/account");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Behind Vercel's proxy the origin is the internal host; prefer the
      // forwarded host so the redirect lands on the public URL.
      // Only a host we own: Vercel sets this header, but behind any other
      // proxy a client could, and the host is half of where we send them.
      const forwarded = request.headers.get("x-forwarded-host");
      const forwardedHost = isTrustedHost(forwarded) ? forwarded : null;
      const isLocal = process.env.NODE_ENV === "development";
      const base =
        isLocal || !forwardedHost ? origin : `https://${forwardedHost}`;
      return NextResponse.redirect(`${base}${next}`);
    }
  }

  // Keep where they were going, so trying again still lands there.
  return NextResponse.redirect(`${origin}/login?error=auth&next=${encodeURIComponent(next)}`);
}
