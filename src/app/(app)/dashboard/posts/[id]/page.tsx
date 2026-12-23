import { PageSkeleton } from "@/components/app/app-header";
import { Suspense } from "react";
import type { Metadata } from "next";
import { ObjectId } from "mongodb";
import { notFound } from "next/navigation";
import { PostForm } from "@/components/app/post-form";
import { isObjectId } from "@/lib/data";
import { entitlement } from "@/lib/billing";
import { features } from "@/lib/env";
import { collections } from "@/lib/mongo";
import { requireProfile } from "@/lib/session";

export const metadata: Metadata = { title: "Edit drop" };

export default function EditPostPage(
  props: PageProps<"/dashboard/posts/[id]">,
) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <EditPostPageContent {...props} />
    </Suspense>
  );
}

async function EditPostPageContent(props: PageProps<"/dashboard/posts/[id]">) {
  const { id } = await props.params;
  const { profile } = await requireProfile(`/dashboard/posts/${id}`);
  const { plan } = entitlement(profile);
  if (!isObjectId(id)) notFound();

  const { posts } = await collections();
  const post = await posts.findOne({
    _id: new ObjectId(id),
    creatorId: profile.userId,
  });
  if (!post) notFound();
  const d = post.delivery;

  return (
    <div className="mx-auto max-w-[1240px] px-6 pt-14">
      <div className="label text-mute">Edit drop</div>
      <h1 className="font-serif-tight mt-4 max-w-[18ch] text-[clamp(40px,5vw,72px)]">
        {post.title}
      </h1>
      {post.unlocks > 0 && (
        <p className="mt-4 max-w-[60ch] text-[15px] text-ink/65">
          {post.unlocks} {post.unlocks === 1 ? "person has" : "people have"}{" "}
          unlocked this. Whatever you change here is what they&apos;ll get next
          time they open it.
        </p>
      )}
      <div className="mt-14">
        <PostForm
          postId={id}
          handle={profile.handle}
          nextSerial={post.serial}
          uploadsEnabled={features.uploads}
          maxFileBytes={plan.maxFileBytes}
          planName={plan.name}
          defaults={{
            title: post.title,
            description: post.description,
            category: post.category,
            price: String(post.pricePaise / 100),
            tone: post.tone,
            deliveryKind: d.kind,
            url: d.kind === "link" ? d.url : "",
            file:
              d.kind === "file"
                ? { key: d.key, name: d.name, size: d.size }
                : null,
          }}
        />
      </div>
    </div>
  );
}
