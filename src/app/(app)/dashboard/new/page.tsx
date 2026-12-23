import { PageSkeleton } from "@/components/app/app-header";
import { Suspense } from "react";
import type { Metadata } from "next";
import { PostForm } from "@/components/app/post-form";
import { entitlement } from "@/lib/billing";
import { features } from "@/lib/env";
import { collections } from "@/lib/mongo";
import { requireProfile } from "@/lib/session";

export const metadata: Metadata = { title: "New drop" };

export default function NewPostPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewPostPageContent />
    </Suspense>
  );
}

async function NewPostPageContent() {
  const { profile } = await requireProfile("/dashboard/new");
  const { plan } = entitlement(profile);
  const { posts } = await collections();
  const count = await posts.countDocuments({ creatorId: profile.userId });

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14">
      <div className="label text-mute">New drop</div>
      <h1 className="font-serif-tight mt-4 text-[clamp(44px,6vw,84px)]">
        Put a price <span className="italic text-ember">on it.</span>
      </h1>
      <div className="mt-14">
        <PostForm
          handle={profile.handle}
          nextSerial={count + 1}
          uploadsEnabled={features.uploads}
          maxFileBytes={plan.maxFileBytes}
          planName={plan.name}
          defaults={{
            title: "",
            description: "",
            category: "prompts",
            price: "49",
            tone: profile.tone,
            deliveryKind: "link",
            url: "",
            file: null,
          }}
        />
      </div>
    </div>
  );
}
