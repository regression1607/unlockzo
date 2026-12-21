import { Suspense } from "react";
import { NavBar } from "@/components/site/nav-bar";
import { getSession } from "@/lib/session";

async function SessionAwareNav() {
  const session = await getSession();
  return <NavBar signedIn={Boolean(session)} />;
}

export function SiteHeader() {
  return (
    <Suspense fallback={<NavBar signedIn={null} />}>
      <SessionAwareNav />
    </Suspense>
  );
}
