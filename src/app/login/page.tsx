import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LoginPanel } from "@/components/app/login-panel";
import { Logo } from "@/components/site/logo";
import { Ticket } from "@/components/ticket";
import { features } from "@/lib/env";
import { getSession, safeNext } from "@/lib/session";

export const metadata: Metadata = { title: "Sign in" };

async function Panel({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const { next: rawNext, error } = await searchParams;
  const next = safeNext(rawNext);
  if (await getSession()) redirect(next);
  return (
    <LoginPanel
      next={next}
      google={features.google}
      devLogin={features.devLogin}
      error={typeof error === "string" ? error : undefined}
    />
  );
}

export default function LoginPage(props: PageProps<"/login">) {
  return (
    <main className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      <aside className="relative hidden overflow-hidden bg-ink p-12 text-paper lg:flex lg:flex-col">
        <div className="[&_a]:text-paper">
          <Logo />
        </div>
        <div className="my-auto">
          <p className="font-serif-tight max-w-[12ch] text-[clamp(48px,5vw,76px)]">
            Make it once. <span className="italic text-ember">Sell it</span>{" "}
            every day.
          </p>
          <div className="mt-16 w-[78%] max-w-[460px] -rotate-3">
            <Ticket
              tone="butter"
              title="DSA sheet — 180 problems, sorted by pattern"
              category="sheet"
              format="XLSX"
              price="₹79"
              handle="codewithanu"
              serial="№ 022"
            />
          </div>
        </div>
        <p className="label text-paper/35">unlockzo.in</p>
      </aside>

      <section className="flex flex-col px-6 py-8 sm:px-12">
        <div className="lg:hidden">
          <Logo />
        </div>
        <div className="mx-auto my-auto w-full max-w-[400px] py-16">
          <Suspense fallback={<div className="h-64" />}>
            <Panel searchParams={props.searchParams} />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
