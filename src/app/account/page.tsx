import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { DeskPage } from "@/components/desk/desk-page";
import { AccountView } from "@/components/auth/account-view";
import { getCurrentUser } from "@/utils/supabase/auth";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false, follow: false },
  alternates: { canonical: "/account" },
};

export default async function AccountPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/account");

  const meta = user.user_metadata ?? {};
  const name = (meta.full_name as string) || (meta.name as string) || null;

  return (
    <DeskPage>
      <Header />
      <main className="flex-1 pb-16">
        <AccountView name={name} email={user.email ?? null} provider={user.app_metadata?.provider} />
      </main>
      <Footer />
    </DeskPage>
  );
}
