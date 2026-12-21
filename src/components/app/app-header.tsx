import { Suspense } from "react";
import { AppNav } from "@/components/app/app-nav";
import { Logo } from "@/components/site/logo";
import { getProfile, getSession } from "@/lib/session";

async function AppNavWithUser() {
  const session = await getSession();
  if (!session) return <AppNav user={null} />;
  const profile = await getProfile(session.user.id);
  return (
    <AppNav
      user={{
        name: profile?.name ?? session.user.name,
        image: session.user.image ?? null,
        handle: profile?.handle ?? null,
      }}
    />
  );
}

export function AppHeader() {
  return (
    <Suspense fallback={<AppNavPlaceholder />}>
      <AppNavWithUser />
    </Suspense>
  );
}

function AppNavPlaceholder() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-paper/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between px-6">
        <Logo href="/dashboard" />
        <span className="h-9 w-9 rounded-full bg-ink/10" />
      </div>
    </header>
  );
}

export function PageSkeleton() {
  return (
    <div className="mx-auto max-w-[1240px] animate-pulse px-6 py-14">
      <div className="h-4 w-24 rounded bg-ink/10" />
      <div className="mt-5 h-14 w-2/3 max-w-md rounded-lg bg-ink/10" />
      <div className="mt-12 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-ink/[0.06]" />
        ))}
      </div>
      <div className="mt-10 space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 rounded-2xl bg-ink/[0.05]" />
        ))}
      </div>
    </div>
  );
}
