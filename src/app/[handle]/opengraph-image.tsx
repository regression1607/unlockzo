import { countLivePosts, getProfileByHandle } from "@/lib/data";
import { ensureConnected } from "@/lib/mongo";
import { creatorOg, ogCard, OG_SIZE } from "@/lib/og";

export const size = OG_SIZE;
export const contentType = "image/png";
export const alt = "A creator on Unlockzo";

/** The preview that unfolds when a creator shares unlockzo.in/<handle>. */
export default async function Image({
  params,
}: {
  params: Promise<{ handle: string }>;
}) {
  const handle = decodeURIComponent((await params).handle)
    .replace(/^@/, "")
    .toLowerCase();
  try {
    await ensureConnected();
    const profile = await getProfileByHandle(handle);
    if (profile) {
      return await creatorOg({
        name: profile.name,
        handle: profile.handle,
        headline: profile.headline,
        image: profile.image,
        tone: profile.tone,
        drops: await countLivePosts(profile.userId),
      });
    }
  } catch (error) {
    // A preview must never fail — fall back to the brand card.
    console.error("creator og image", error);
  }
  return ogCard({
    eyebrow: "Unlockzo",
    title: "Sell what you know",
    accent: "with one link.",
  });
}
