import { PageSkeleton } from "@/components/app/app-header";
import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/app/profile-form";
import { getProfile, requireUser, safeNext } from "@/lib/session";

export const metadata: Metadata = { title: "Make your card" };

const suggestHandle = (email: string) =>
  email
    .split("@")[0]!
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, "")
    .replace(/^[._]+|[._]+$/g, "")
    .slice(0, 24);

export default function OnboardingPage(props: PageProps<"/onboarding">) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <OnboardingPageContent {...props} />
    </Suspense>
  );
}

async function OnboardingPageContent(props: PageProps<"/onboarding">) {
  const { next: rawNext } = await props.searchParams;
  const next = safeNext(rawNext);
  const user = await requireUser(
    `/onboarding?next=${encodeURIComponent(next)}`,
  );
  if (await getProfile(user.id)) redirect(next);

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14">
      <div className="label text-mute">Step 1 of 1</div>
      <h1 className="font-serif-tight mt-4 max-w-[16ch] text-[clamp(48px,7vw,96px)]">
        Make your <span className="italic text-ember">card.</span>
      </h1>
      <p className="mt-5 max-w-[52ch] text-[17px] leading-relaxed text-ink/65">
        This is your public page — the place people land when they want to see
        everything you sell. You can change all of it later.
      </p>
      <div className="mt-16">
        <ProfileForm
          next={next}
          submitLabel="Create my card"
          defaults={{
            name: user.name ?? "",
            handle: suggestHandle(user.email),
            headline: "",
            bio: "",
            location: "",
            phone: "",
            showPhone: false,
            tone: "ink",
            links: {},
            image: user.image ?? null,
            drops: 0,
            since: "EST. 2026",
          }}
        />
      </div>
    </div>
  );
}
