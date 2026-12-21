import { PageSkeleton } from "@/components/app/app-header";
import { Suspense } from "react";
import type { Metadata } from "next";
import { ProfileForm } from "@/components/app/profile-form";
import { listPosts } from "@/lib/data";
import { requireProfile } from "@/lib/session";

export const metadata: Metadata = { title: "Profile" };

export default function ProfilePage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ProfilePageContent />
    </Suspense>
  );
}

async function ProfilePageContent() {
  const { profile } = await requireProfile("/dashboard/profile");
  const posts = await listPosts(profile.userId, { liveOnly: true });

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14">
      <div className="label text-mute">Profile</div>
      <h1 className="font-serif-tight mt-4 text-[clamp(44px,6vw,80px)]">
        Your <span className="italic">card.</span>
      </h1>
      <p className="mt-4 max-w-[52ch] text-[16px] text-ink/65">
        Changing your handle changes every link you&apos;ve shared — old links
        will stop working.
      </p>
      <div className="mt-14">
        <ProfileForm
          next="/dashboard/profile?saved=1"
          submitLabel="Save changes"
          defaults={{
            name: profile.name,
            handle: profile.handle,
            headline: profile.headline,
            bio: profile.bio,
            location: profile.location,
            phone: profile.phone.replace(/^\+91/, ""),
            showPhone: profile.showPhone,
            tone: profile.tone,
            links: profile.links,
            image: profile.image,
            drops: posts.length,
            since: `EST. ${profile.createdAt.getFullYear()}`,
          }}
        />
      </div>
    </div>
  );
}
