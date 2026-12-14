import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { SignInButtons } from "@/components/auth/sign-in-buttons";
import { isSupabaseConfigured } from "@/utils/supabase/server";
import { getCurrentUser } from "@/utils/supabase/auth";
import { site } from "@/lib/site";
import { safeNext } from "@/lib/safe-next";

export const metadata: Metadata = {
  title: "Sign in",
  description: site.loginPage.description,
  robots: { index: false, follow: false },
  alternates: { canonical: "/login" },
};

// One soft colour per thing an account is for.
const USE_TONE = ["bg-lavender", "bg-sage"];

/**
 * Sign in, in the new look (.claude/skills/app-feel): the heading in two
 * voices with what an account is for beside it, and the two ways in on one
 * soft colour block, GitHub filled as the one primary action. Only what an
 * account really does today is claimed.
 */
export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string | string[]; next?: string | string[] }>;
}) {
  const { error, next } = await searchParams;
  // Back to where they were asked to sign in, if that is a page on this site.
  // Never back to this page itself: a signed-in visitor would loop on it.
  const wanted = safeNext(next, "/account");
  const destination = /^\/login(?:[/?#]|$)/.test(wanted) ? "/account" : wanted;
  // Already signed in? Skip the sign-in screen.
  if (await getCurrentUser()) redirect(destination);
  const t = site.loginPage;

  return (
    <DeskPage>
      <Header />
      <main className="flex-1 pb-16">
        <section className="px-4 pt-10 pb-16 sm:px-8 sm:pt-20">
          <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:items-start lg:gap-12">
            <div className="lg:col-span-7">
              <p className="flex items-center gap-2.5 font-mono text-sm text-subtle">
                <span aria-hidden className="size-2 rounded-full bg-coral-mark" />
                {t.label}
              </p>
              <h1 className="mt-5 text-balance text-[clamp(2.75rem,6.4vw,5.25rem)] leading-[1] text-foreground">
                <span className="soft-emboss font-punch font-extrabold tracking-[-0.05em]">{t.statement}</span>{" "}
                <span className="block font-punch font-light tracking-[-0.035em]">{t.aside}</span>
              </h1>
              <p className="mt-7 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted">{t.lead}</p>
            </div>

            {/* The ways in: one block, beside the heading on a wide screen and
                straight under it on a phone, so it is never below the fold. */}
            <div className="soft-raised rounded-app bg-mist p-6 text-ink sm:p-8 lg:col-span-5 lg:mt-12">
              {error ? (
                <p role="alert" className="mb-5 rounded-[1rem] bg-paper-white px-4 py-3 text-sm font-medium text-ink">
                  {t.error}
                </p>
              ) : null}
              {isSupabaseConfigured() ? (
                <SignInButtons look="desk" next={destination} />
              ) : (
                <p className="rounded-[1rem] bg-paper-white px-4 py-3 text-sm">{t.notConfigured}</p>
              )}
              <p className="mt-5 text-sm leading-relaxed text-ink/80">{t.promise}</p>
            </div>
          </div>

          <div className="mx-auto mt-14 max-w-6xl sm:mt-20">
            <h2 className="font-punch text-[1.5rem] font-extrabold leading-tight tracking-[-0.03em] text-foreground">{t.usesTitle}</h2>
            <ul className="mt-6 grid gap-3 sm:grid-cols-2">
              {t.uses.map((u, i) => (
                <li key={u.title} className={`soft-raised rounded-app p-6 text-ink sm:p-7 ${USE_TONE[i % USE_TONE.length]}`}>
                  <h3 className="font-punch text-[1.375rem] font-extrabold leading-tight tracking-[-0.03em]">{u.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed">{u.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </DeskPage>
  );
}
